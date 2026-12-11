import AsyncStorage from "@react-native-async-storage/async-storage";
import { onAuthStateChanged, signOut as fbSignOut, type User } from "firebase/auth";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toMosque } from "./data";
import { auth, db } from "./firebase";
import type { Mosque, Place } from "./types";

/** The user's saved postcode and "Near me" radius, kept on the device. */
export type Home = Place & { radiusMiles: number };
export const DEFAULT_RADIUS_MILES = 10;

type Session = {
  user: User | null;
  mosque: Mosque | null; // the signed-in user's access request, if any
  isAdmin: boolean;
  authLoading: boolean; // true until user, mosque and isAdmin are all known
  home: Home | null;
  homeLoading: boolean;
  setHome: (home: Home | null) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<Session | null>(null);
const HOME_KEY = "home";

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [mosque, setMosque] = useState<Mosque | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [home, setHomeState] = useState<Home | null>(null);
  const [homeLoading, setHomeLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(HOME_KEY)
      .then((v) => setHomeState(v ? JSON.parse(v) : null))
      .catch(() => setHomeState(null))
      .finally(() => setHomeLoading(false));
  }, []);

  useEffect(() => {
    let stopMosque = () => {};
    let latest = 0; // a newer auth change makes an older callback stale after its await
    const stopAuth = onAuthStateChanged(auth, async (u) => {
      const run = ++latest;
      stopMosque();
      stopMosque = () => {};
      setUser(u);
      setMosque(null);
      if (!u) {
        setMosque(null);
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }
      setAuthLoading(true);
      const admin = await getDoc(doc(db, "admins", u.uid)).then((d) => d.exists(), () => false);
      if (run !== latest) return;
      setIsAdmin(admin);
      stopMosque = onSnapshot(
        doc(db, "mosques", u.uid),
        (d) => {
          setMosque(d.exists() ? toMosque(d.id, d.data()) : null);
          setAuthLoading(false);
        },
        () => {
          setMosque(null);
          setAuthLoading(false);
        },
      );
    });
    return () => {
      stopMosque();
      stopAuth();
    };
  }, []);

  const setHome = async (h: Home | null) => {
    setHomeState(h);
    if (h) await AsyncStorage.setItem(HOME_KEY, JSON.stringify(h));
    else await AsyncStorage.removeItem(HOME_KEY);
  };

  return (
    <SessionContext.Provider
      value={{ user, mosque, isAdmin, authLoading, home, homeLoading, setHome, signOut: () => fbSignOut(auth) }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): Session {
  const s = useContext(SessionContext);
  if (!s) throw new Error("useSession must be used inside SessionProvider");
  return s;
}

/** Where a signed-in user should land: admins → requests, approved mosques → post, everyone else → request/waiting. */
export function homeRouteFor(s: Pick<Session, "isAdmin" | "mosque">): "/admin" | "/post" | "/request" {
  if (s.isAdmin) return "/admin";
  if (s.mosque?.status === "approved") return "/post";
  return "/request";
}
