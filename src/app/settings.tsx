import Constants from "expo-constants";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Body, Button, Card, Loading, Message, Screen, Title } from "@/components/ui";
import { usingEmulator } from "@/lib/firebase";
import { useSession } from "@/lib/session";
import { radius, useColors } from "@/lib/theme";

const RADIUS_CHOICES = [5, 10, 25, 50];

export default function Settings() {
  return (
    <Screen>
      <AreaCard />
      <MosqueCard />
      <Card>
        <Title>About</Title>
        <Body>Janazah Alerts</Body>
        <Body muted>Version {Constants.expoConfig?.version}</Body>
        {usingEmulator ? <Message tone="warning">Dev: using local Firebase emulators</Message> : null}
      </Card>
    </Screen>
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
    <Card>
      <Title>Your area</Title>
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
          <Body muted>"Near me" distance</Body>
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
                    borderRadius: radius.input,
                    borderWidth: 1,
                    borderColor: selected ? c.accent : c.borderStrong,
                    backgroundColor: selected ? c.accent : c.surface,
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <Text style={{ color: selected ? "#FFFFFF" : c.text, fontSize: 15, fontWeight: "600" }}>{miles} miles</Text>
                </Pressable>
              );
            })}
          </View>
          {error ? <Message tone="error">{error}</Message> : null}
        </>
      )}
    </Card>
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
    <Card>
      <Title>For mosques</Title>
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
          {isAdmin || approved ? <Button title="Post a janazah" onPress={() => router.push("/post")} /> : null}
          {isAdmin ? <Button title="Requests" variant="secondary" onPress={() => router.push("/admin")} /> : null}
          {!isAdmin && !approved ? <Button title="Request status" onPress={() => router.push("/request")} /> : null}
          <Button title="Sign out" variant="secondary" onPress={leave} />
          {error ? <Message tone="error">{error}</Message> : null}
        </>
      )}
    </Card>
  );
}
