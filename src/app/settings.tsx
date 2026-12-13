import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Body, Button, Card, Loading, Message, Screen } from "@/components/ui";
import { usingEmulator } from "@/lib/firebase";
import { useSession } from "@/lib/session";
import { font, radius, space, useColors } from "@/lib/theme";

const RADIUS_CHOICES = [5, 10, 25, 50];

export default function Settings() {
  return (
    <Screen>
      <AreaCard />
      <MosqueCard />
      <Label>About</Label>
      <Card>
        <Body>Janazah Alerts</Body>
        <Body muted>Version {Constants.expoConfig?.version}</Body>
        {usingEmulator ? <Message tone="warning">Dev: using local Firebase emulators</Message> : null}
      </Card>
    </Screen>
  );
}

/** Uppercase label above a card. */
function Label({ children }: { children: string }) {
  const c = useColors();
  return (
    <Text accessibilityRole="header" style={[font.label, { color: c.textSecondary, marginTop: space.sm, marginLeft: space.xs }]}>
      {children}
    </Text>
  );
}

function AreaCard() {
  const c = useColors();
  const { home, homeLoading, setHome } = useSession();
  const [error, setError] = useState<string | null>(null);

  const choose = (radiusMiles: number) => {
    setError(null);
    setHome({ ...home!, radiusMiles }).catch(() => setError("Couldn't save the distance. Try again."));
  };

  return (
    <>
      <Label>Your area</Label>
      <Card>
        {homeLoading ? (
          <Loading />
        ) : !home ? (
          <Button title="Set your postcode" onPress={() => router.push("/postcode")} />
        ) : (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <Body>Postcode: {home.postcode}</Body>
              <Button title="Change" variant="secondary" onPress={() => router.push("/postcode")} />
            </View>
            <Body muted>&quot;Near me&quot; distance</Body>
            <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: 8 }}>
              {RADIUS_CHOICES.map((miles) => {
                const selected = home.radiusMiles === miles;
                return (
                  <Pressable
                    key={miles}
                    accessibilityRole="radio"
                    aria-checked={selected}
                    onPress={() => choose(miles)}
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: 48,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: radius.pill,
                      backgroundColor: selected ? c.accent : c.surfaceMuted,
                      opacity: pressed ? 0.85 : 1,
                    })}
                  >
                    <Text style={{ color: selected ? "#FFFFFF" : c.text, fontSize: 15, fontWeight: "600" }}>{miles} mi</Text>
                  </Pressable>
                );
              })}
            </View>
            {error ? <Message tone="error">{error}</Message> : null}
          </>
        )}
      </Card>
    </>
  );
}

function MosqueCard() {
  const { user, mosque, isAdmin, authLoading, signOut } = useSession();
  const [error, setError] = useState<string | null>(null);
  const approved = mosque?.status === "approved";

  const status = isAdmin
    ? "Admin"
    : approved
      ? `Approved mosque: ${mosque.name}`
      : mosque?.status === "pending"
        ? "Request pending"
        : mosque?.status === "rejected"
          ? "Request not approved"
          : "No request yet";

  const leave = () => {
    setError(null);
    signOut().catch((e: Error) => setError(e.message));
  };

  return (
    <>
      <Label>For mosques</Label>
      <Card>
        {authLoading ? (
          <Loading />
        ) : !user ? (
          <>
            <Body>Mosques can post janazahs after approval.</Body>
            <Button title="Mosque sign in" onPress={() => router.push("/sign-in")} />
          </>
        ) : (
          <>
            <Body muted>{user.email}</Body>
            <Body>{status}</Body>
            <View>
              {isAdmin || approved ? <LinkRow icon="add-circle-outline" label="Post a janazah" href="/post" /> : null}
              {isAdmin ? <LinkRow icon="people-outline" label="Requests" href="/admin" /> : null}
              {!isAdmin && !approved ? <LinkRow icon="time-outline" label="Request status" href="/request" /> : null}
            </View>
            <Button title="Sign out" variant="ghost" onPress={leave} />
            {error ? <Message tone="error">{error}</Message> : null}
          </>
        )}
      </Card>
    </>
  );
}

function LinkRow({ icon, label, href }: { icon: keyof typeof Ionicons.glyphMap; label: string; href: Href }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push(href)}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: space.md,
        minHeight: 52,
        borderTopWidth: 1,
        borderTopColor: c.border,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={c.accentText} />
      <Text style={[font.bodyStrong, { color: c.text, flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={c.textSecondary} />
    </Pressable>
  );
}
