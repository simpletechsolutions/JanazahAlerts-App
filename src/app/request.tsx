import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { formatWhen } from "@/components/JanazahCard";
import { Body, Button, Card, Empty, Field, Loading, Message, Screen, Title } from "@/components/ui";
import { requestAccess } from "@/lib/data";
import { homeRouteFor, useSession } from "@/lib/session";
import { font, space, useColors } from "@/lib/theme";
import type { Mosque } from "@/lib/types";

export default function RequestScreen() {
  const session = useSession();
  const { user, mosque, isAdmin, authLoading, signOut } = session;
  const [signingOut, setSigningOut] = useState(false);

  // While signing out, don't let the signed-out redirect beat our own trip to "/".
  if (authLoading || (signingOut && !user)) return <Loading />;
  if (!user) return <Redirect href="/sign-in" />;
  if (isAdmin || mosque?.status === "approved") return <Redirect href={homeRouteFor(session)} />;

  async function leave() {
    setSigningOut(true);
    await signOut();
    router.replace("/");
  }

  return (
    <Screen>
      {!mosque ? (
        <RequestForm key={user.uid} />
      ) : mosque.status === "rejected" ? (
        <>
          <Message tone="error">Your request wasn&apos;t approved. If you think this is a mistake, contact us.</Message>
          <Details mosque={mosque} />
        </>
      ) : (
        <>
          <Empty icon="time-outline" title="Your request is being reviewed" body="This page updates automatically once you're approved." />
          <Details mosque={mosque} />
        </>
      )}
      <Body muted>Signed in as {user.email}</Body>
      <Button title="Sign out" variant="secondary" onPress={leave} loading={signingOut} />
    </Screen>
  );
}

function RequestForm() {
  const c = useColors();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [phone, setPhone] = useState("");
  const [tried, setTried] = useState(false); // field errors show after the first submit
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errors = {
    name: name.trim() ? undefined : "Enter the mosque name.",
    address: address.trim() ? undefined : "Enter the address.",
    postcode: postcode.trim() ? undefined : "Enter the postcode.",
    phone: phone.trim() ? undefined : "Enter a phone number.",
  };

  async function submit() {
    if (sending) return;
    setTried(true);
    setError(null);
    if (Object.values(errors).some(Boolean)) return;
    setSending(true);
    try {
      // No success handling: the session's live mosque doc switches this screen to the waiting view.
      await requestAccess({ name, address, postcode, phone });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't send your request. Try again.");
    } finally {
      setSending(false);
    }
  }

  const shown: Partial<typeof errors> = tried ? errors : {};
  const enter = { returnKeyType: "done", onSubmitEditing: submit } as const;
  const groupLabel = [font.label, { color: c.textSecondary }];

  return (
    <>
      <Title>Request access to post</Title>
      <Body muted>Tell us about your mosque. An admin checks every request before you can post.</Body>
      <Card style={{ gap: 14 }}>
        <Text accessibilityRole="header" style={groupLabel}>Your mosque</Text>
        <Field
          label="Mosque name"
          value={name}
          onChangeText={setName}
          error={shown.name}
          maxLength={100}
          autoCapitalize="words"
          autoComplete="organization"
          textContentType="organizationName"
          {...enter}
        />
        <Field
          label="Address"
          value={address}
          onChangeText={setAddress}
          error={shown.address}
          maxLength={200}
          autoCapitalize="words"
          autoComplete="street-address"
          textContentType="fullStreetAddress"
          {...enter}
        />
        <Field
          label="Postcode"
          value={postcode}
          onChangeText={setPostcode}
          error={shown.postcode}
          maxLength={10}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="postal-code"
          textContentType="postalCode"
          {...enter}
        />
        <Text accessibilityRole="header" style={[groupLabel, { marginTop: space.sm }]}>Contact</Text>
        <Field
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          error={shown.phone}
          maxLength={30}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          {...enter}
        />
        {error ? <Message tone="error">{error}</Message> : null}
        <Button title="Request access" onPress={submit} loading={sending} />
      </Card>
    </>
  );
}

/** What the mosque submitted. */
function Details({ mosque: m }: { mosque: Mosque }) {
  const c = useColors();
  const rows = [
    ["Mosque name", m.name],
    ["Address", m.address],
    ["Postcode", m.postcode],
    ["Phone", m.phone],
    ["Email", m.email],
    ["Sent", formatWhen(m.createdAt)],
  ];
  return (
    <Card style={{ gap: 0, paddingVertical: space.xs }}>
      {rows.map(([label, value], i) => (
        <View key={label} style={{ paddingVertical: space.md, borderTopWidth: i ? 1 : 0, borderTopColor: c.border }}>
          <Text style={[font.small, { color: c.textSecondary }]}>{label}</Text>
          <Body>{value}</Body>
        </View>
      ))}
    </Card>
  );
}
