import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Field, Loading, Logo } from "@/components/ui";
import { lookupArea } from "@/lib/geo";
import { markPostcodePrompted } from "@/lib/postcodePrompt";
import { DEFAULT_RADIUS_MILES, useSession } from "@/lib/session";
import { font, radius, shadow, space, useColors } from "@/lib/theme";

function close() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

/** A pop-up over the tabs: the route is a transparent modal (see _layout.tsx). */
export default function PostcodeScreen() {
  const c = useColors();
  const { home, homeLoading } = useSession();
  const insets = useSafeAreaInsets();
  const sheet = useWindowDimensions().width < 600; // bottom sheet on phones, centred dialog on wider screens
  useEffect(markPostcodePrompted, []);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    // Capture phase: react-native-web inputs stop keydown from bubbling.
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, []);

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
        <ScrollView
          contentContainerStyle={
            sheet
              ? { flexGrow: 1, justifyContent: "flex-end", paddingTop: insets.top + space.lg }
              : { flexGrow: 1, justifyContent: "center", padding: space.lg }
          }
          keyboardShouldPersistTaps="handled"
        >
          <View
            role="dialog"
            aria-modal
            aria-label="Your postcode"
            style={[
              { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, padding: space.xl, gap: space.lg },
              shadow.raised,
              sheet
                ? {
                    borderTopLeftRadius: radius.sheet,
                    borderTopRightRadius: radius.sheet,
                    borderBottomWidth: 0,
                    paddingTop: space.md,
                    paddingBottom: space.xl + insets.bottom,
                  }
                : { width: "100%", maxWidth: 420, alignSelf: "center", borderRadius: radius.sheet },
            ]}
          >
            {sheet ? <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: c.borderStrong, alignSelf: "center" }} /> : null}
            <View style={{ alignItems: "center" }}>
              <Logo size={60} />
            </View>
            {/* The form takes its initial value from the saved postcode, so wait for it to load. */}
            {homeLoading ? <Loading /> : <PostcodeForm />}
            <Button title={home ? "Cancel" : "Not now"} variant="ghost" onPress={close} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={close}
              style={({ pressed }) => ({
                position: "absolute",
                top: space.md,
                right: space.md,
                width: 44,
                height: 44,
                borderRadius: radius.pill,
                backgroundColor: c.surfaceMuted,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="close" size={22} color={c.text} />
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function PostcodeForm() {
  const c = useColors();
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
      place = await lookupArea(value);
    } catch {
      return fail("Couldn't check the postcode. Check your connection.");
    }
    if (!place) return fail("We couldn't find that postcode. Check it and try again.");
    await setHome({ ...place, radiusMiles: home?.radiusMiles ?? DEFAULT_RADIUS_MILES });
    close();
  };

  return (
    <>
      <View style={{ gap: space.xs }}>
        <Text accessibilityRole="header" style={[font.title, { color: c.text, textAlign: "center" }]}>
          Find janazahs near you
        </Text>
        <Text style={[font.body, { color: c.textSecondary, textAlign: "center" }]}>
          Enter your UK postcode, or just the first half (like E1). It stays on this device.
        </Text>
      </View>
      {home ? <Text style={[font.body, { color: c.textSecondary, textAlign: "center" }]}>Currently {home.postcode}</Text> : null}
      <Field
        label="Postcode"
        placeholder="e.g. E1 1JQ"
        autoFocus={Platform.OS === "web"}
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
      <Button title="Show janazahs" onPress={save} loading={saving} />
      <Text style={[font.small, { color: c.textSecondary, textAlign: "center" }]}>
        Just trying it out? Any UK postcode has demo janazahs nearby, or try{" "}
        <Text accessibilityRole="button" onPress={() => setValue("E1")} style={{ color: c.accentText, fontWeight: "600" }}>
          E1 (East London)
        </Text>
        .
      </Text>
    </>
  );
}
