import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Body, Button, Card, Field, Loading, Title } from "@/components/ui";
import { lookupPostcode } from "@/lib/geo";
import { markPostcodePrompted } from "@/lib/postcodePrompt";
import { DEFAULT_RADIUS_MILES, useSession } from "@/lib/session";
import { radius, shadow, space, useColors } from "@/lib/theme";

function close() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

/** A pop-up over the tabs: the route is a transparent modal (see _layout.tsx). */
export default function PostcodeScreen() {
  const c = useColors();
  const { home, homeLoading } = useSession();
  useEffect(markPostcodePrompted, []);

  return (
    <View style={{ flex: 1 }}>
      <Image
        source={require("../../assets/backdrop.jpg")}
        resizeMode="cover"
        blurRadius={4}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%", opacity: 0.88 }]}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }]} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: space.lg }} keyboardShouldPersistTaps="handled">
          <Card style={{ width: "100%", maxWidth: 420, alignSelf: "center", borderRadius: radius.sheet, padding: space.xl, gap: space.lg, ...shadow.raised }}>
            {/* The form takes its initial value from the saved postcode, so wait for it to load. */}
            {homeLoading ? <Loading /> : <PostcodeForm />}
            <Button title={home ? "Cancel" : "Not now"} variant="ghost" onPress={close} />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function PostcodeForm() {
  const { home, setHome } = useSession();
  const [value, setValue] = useState(home?.postcode ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fail = (message: string) => {
    setError(message);
    setSaving(false);
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    let place;
    try {
      place = await lookupPostcode(value);
    } catch {
      return fail("Couldn't check the postcode. Check your connection.");
    }
    if (!place) return fail("We couldn't find that postcode. Check it and try again.");
    await setHome({ ...place, radiusMiles: home?.radiusMiles ?? DEFAULT_RADIUS_MILES });
    close();
  };

  return (
    <>
      <Title>What's your postcode?</Title>
      <Body>We'll show janazahs near you. Your postcode stays on this device.</Body>
      {home ? <Body muted>Currently {home.postcode}</Body> : null}
      <Field
        label="Postcode"
        value={value}
        onChangeText={(text) => {
          setValue(text);
          setError(null);
        }}
        error={error}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="postal-code"
        textContentType="postalCode"
        returnKeyType="go"
        onSubmitEditing={save}
      />
      <Button title="Continue" onPress={save} loading={saving} />
    </>
  );
}
