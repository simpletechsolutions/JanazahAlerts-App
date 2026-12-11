import { router } from "expo-router";
import { useState } from "react";
import { Body, Button, Field, Loading, Screen, Title } from "@/components/ui";
import { lookupPostcode } from "@/lib/geo";
import { DEFAULT_RADIUS_MILES, useSession } from "@/lib/session";

export default function PostcodeScreen() {
  const { homeLoading } = useSession();
  // The form takes its initial value from the saved postcode, so wait for it to load.
  return <Screen>{homeLoading ? <Loading /> : <PostcodeForm />}</Screen>;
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
    if (router.canGoBack()) router.back();
    else router.replace("/");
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
