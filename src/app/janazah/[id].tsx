import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { router, Stack, useCanGoBack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, Share, Text, View } from "react-native";
import { openDirections } from "@/components/JanazahCard";
import { Body, Button, Card, CardSkeleton, Message, Screen } from "@/components/ui";
import { deleteJanazah, useJanazah } from "@/lib/data";
import { distanceMiles } from "@/lib/geo";
import { useSession } from "@/lib/session";
import { font, radius, space, useColors } from "@/lib/theme";
import type { Janazah } from "@/lib/types";

/** "Saturday 12 December, 1:30 pm". Built from parts because ICU versions punctuate the combined format differently. */
function fullWhen(d: Date) {
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long" });
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  const time = d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });
  return `${weekday} ${date}, ${time}`;
}

/** "in 20 minutes", "in 3 hours", "tomorrow", "in 4 days". Hand-written so it doesn't depend on Hermes Intl support. */
function fromNow(d: Date) {
  const plural = (n: number, unit: string) => `in ${n} ${unit}${n === 1 ? "" : "s"}`;
  const midnight = (x: Date) => new Date(x).setHours(0, 0, 0, 0);
  const now = new Date();
  const minutes = Math.max(1, Math.round((d.getTime() - now.getTime()) / 60_000));
  if (minutes < 60) return plural(minutes, "minute");
  // Rounded, so a 23 or 25 hour day at a clock change still counts as one.
  const days = Math.round((midnight(d) - midnight(now)) / 86_400_000);
  if (days === 0) return plural(Math.round(minutes / 60), "hour");
  return days === 1 ? "tomorrow" : plural(days, "day");
}

export default function JanazahScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { janazah, loading, error } = useJanazah(id);
  const { user, isAdmin, home } = useSession();
  const c = useColors();
  const canGoBack = useCanGoBack();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  // Opened from a shared link there's no history, so offer a way to the list.
  const header = (
    <Stack.Screen
      options={{
        title: "Janazah",
        headerLeft: canGoBack
          ? undefined
          : () => (
              <Pressable accessibilityRole="link" onPress={() => router.replace("/")} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 12 }}>
                <Text style={{ color: c.accentText, fontSize: 15, fontWeight: "600" }}>Home</Text>
              </Pressable>
            ),
      }}
    />
  );

  // `deleting` also covers the moment the live listener reports the doc gone, before we've navigated away.
  if (loading || (deleting && !janazah)) {
    return (
      <Screen>
        {header}
        <CardSkeleton />
      </Screen>
    );
  }
  if (error) {
    return (
      <Screen>
        {header}
        <Message tone="error">{error}</Message>
        <Button title="See all janazahs" variant="secondary" onPress={() => router.replace("/janazahs")} />
      </Screen>
    );
  }
  if (!janazah) {
    return (
      <Screen>
        {header}
        <Message>This janazah was removed or the link is wrong</Message>
        <Button title="See all janazahs" onPress={() => router.replace("/janazahs")} />
      </Screen>
    );
  }

  const passed = janazah.startsAt.getTime() < Date.now();

  async function share(j: Janazah) {
    setFeedback(null);
    const url = Platform.OS === "web" ? window.location.href : Linking.createURL("/janazah/" + id);
    const message = `Janazah of ${j.name}\n${fullWhen(j.startsAt)}\n${j.mosqueName}\n${j.address}, ${j.postcode}\n${url}`;
    try {
      if (Platform.OS !== "web") await Share.share({ message });
      else if (typeof navigator.share === "function") await navigator.share({ text: message });
      else {
        await navigator.clipboard.writeText(url);
        setFeedback({ tone: "success", text: "Link copied" });
      }
    } catch (e) {
      // Closing the browser's share sheet rejects with AbortError: not a failure.
      if ((e as Error).name === "AbortError") return;
      setFeedback({ tone: "error", text: `Couldn't share. Copy this link instead: ${url}` });
    }
  }

  async function remove() {
    if (!confirming) return setConfirming(true);
    setDeleting(true);
    setFeedback(null);
    try {
      await deleteJanazah(id);
      if (router.canGoBack()) router.back();
      else router.replace("/");
    } catch (e) {
      setDeleting(false);
      setConfirming(false);
      setFeedback({ tone: "error", text: (e as Error).message });
    }
  }

  return (
    <Screen>
      {header}
      {passed ? <Message tone="warning">This janazah has passed</Message> : null}
      <View style={{ backgroundColor: c.hero, borderRadius: 24, padding: 20, gap: space.sm }}>
        <Text style={[font.label, { color: c.onHeroMuted }]}>Janazah prayer</Text>
        <Text accessibilityRole="header" style={[font.display, { color: c.onHero }]}>
          {janazah.name}
        </Text>
        <Text style={[font.bodyStrong, { color: c.onHero }]}>{fullWhen(janazah.startsAt)}</Text>
        {passed ? null : (
          <View style={{ alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.14)", borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6 }}>
            <Text style={[font.small, { color: c.onHero, fontWeight: "600" }]}>{fromNow(janazah.startsAt)}</Text>
          </View>
        )}
      </View>
      <Card style={{ gap: space.lg }}>
        <Row icon="business" title={janazah.mosqueName} detail={`${janazah.address}, ${janazah.postcode}`} />
        {home ? <Row icon="navigate" title={`${distanceMiles(home, janazah).toFixed(1)} miles away`} detail={`from ${home.postcode}`} /> : null}
        {janazah.notes ? <Row icon="document-text" title="Notes" detail={janazah.notes} /> : null}
      </Card>
      <Button title="Directions" icon="navigate-outline" onPress={() => openDirections(janazah)} />
      <Button title="Share" icon="share-outline" variant="secondary" onPress={() => share(janazah)} />
      {feedback ? <Message tone={feedback.tone}>{feedback.text}</Message> : null}
      {user && (user.uid === janazah.postedBy || isAdmin) ? (
        <View style={{ marginTop: space.xl }}>
          <Button title={confirming ? "Tap again to delete" : "Delete"} variant="danger" loading={deleting} onPress={remove} />
        </View>
      ) : null}
    </Screen>
  );
}

/** An icon in a circle beside a bold line and a detail line. */
function Row({ icon, title, detail }: { icon: keyof typeof Ionicons.glyphMap; title: string; detail: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", gap: space.md }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.accentSoft, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={icon} size={18} color={c.onAccentSoft} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[font.bodyStrong, { color: c.text }]}>{title}</Text>
        <Body muted>{detail}</Body>
      </View>
    </View>
  );
}
