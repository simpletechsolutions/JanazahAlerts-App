import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
} from "firebase/firestore";
import { useEffect, useState, useSyncExternalStore } from "react";
import { auth, db } from "./firebase";
import { lookupPostcode } from "./geo";
import type { Janazah, Mosque, MosqueStatus } from "./types";

const toJanazah = (id: string, x: DocumentData): Janazah =>
  ({ ...x, id, notes: x.notes ?? "", startsAt: x.startsAt.toDate() }) as Janazah;

export const toMosque = (uid: string, x: DocumentData): Mosque =>
  ({ ...x, uid, createdAt: x.createdAt?.toDate() ?? new Date() }) as Mosque;

function currentUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("You need to be signed in.");
  return uid;
}

// One shared listener for every screen that lists janazahs, so a page load reads each doc once, not once per screen.
const empty = { janazahs: [] as Janazah[], loading: true, error: null as string | null };
let shared = empty;
const listeners = new Set<() => void>();
let stop: (() => void) | null = null;
const publish = (next: typeof shared) => {
  shared = next;
  listeners.forEach((l) => l());
};
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!stop) {
    const since = Timestamp.fromMillis(Date.now() - 60 * 60 * 1000);
    const q = query(collection(db, "janazahs"), where("startsAt", ">=", since), orderBy("startsAt"));
    stop = onSnapshot(
      q,
      (snap) => publish({ janazahs: snap.docs.map((d) => toJanazah(d.id, d.data())), loading: false, error: null }),
      (e) => publish({ ...shared, loading: false, error: e.message }),
    );
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      stop?.();
      stop = null;
      shared = empty;
    }
  };
}
const snapshot = () => shared;

/** Live list of upcoming janazahs (started under an hour ago, or later), soonest first. */
export function useJanazahs() {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** One janazah, live. `janazah` is null when it doesn't exist (or was deleted). */
export function useJanazah(id: string) {
  const [janazah, setJanazah] = useState<Janazah | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(
    () =>
      onSnapshot(
        doc(db, "janazahs", id),
        (d) => {
          setJanazah(d.exists() ? toJanazah(d.id, d.data()) : null);
          setLoading(false);
        },
        (e) => {
          setError(e.message);
          setLoading(false);
        },
      ),
    [id],
  );
  return { janazah, loading, error };
}

export type NewJanazah = Pick<Janazah, "name" | "mosqueName" | "address" | "postcode" | "startsAt" | "notes">;

/** Geocodes the postcode and posts. Throws a readable Error (bad postcode, not allowed, offline). */
export async function postJanazah(input: NewJanazah): Promise<string> {
  const place = await lookupPostcode(input.postcode);
  if (!place) throw new Error("That postcode wasn't found.");
  const ref = await addDoc(collection(db, "janazahs"), {
    name: input.name.trim(),
    mosqueName: input.mosqueName.trim(),
    address: input.address.trim(),
    notes: input.notes.trim(),
    ...place,
    startsAt: Timestamp.fromDate(input.startsAt),
    postedBy: currentUid(),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export const deleteJanazah = (id: string) => deleteDoc(doc(db, "janazahs", id));

export type AccessRequest = Pick<Mosque, "name" | "address" | "postcode" | "phone">;

/** Creates the signed-in user's `mosques/{uid}` request with status "pending". */
export async function requestAccess(input: AccessRequest): Promise<void> {
  const place = await lookupPostcode(input.postcode);
  if (!place) throw new Error("That postcode wasn't found.");
  await setDoc(doc(db, "mosques", currentUid()), {
    name: input.name.trim(),
    address: input.address.trim(),
    postcode: place.postcode,
    phone: input.phone.trim(),
    email: auth.currentUser?.email ?? "",
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

/** Admin only: every mosque request, live, newest first. */
export function useMosques() {
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(
    () =>
      onSnapshot(
        collection(db, "mosques"),
        (snap) => {
          const list = snap.docs.map((d) => toMosque(d.id, d.data()));
          setMosques(list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
          setLoading(false);
        },
        (e) => {
          setError(e.message);
          setLoading(false);
        },
      ),
    [],
  );
  return { mosques, loading, error };
}

export const setMosqueStatus = (uid: string, status: MosqueStatus) =>
  updateDoc(doc(db, "mosques", uid), { status });
