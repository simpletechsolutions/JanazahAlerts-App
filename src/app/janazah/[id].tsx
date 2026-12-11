import * as Linking from "expo-linking";
import { router, Stack, useLocalSearchParams, useNavigation } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, Share, Text, View } from "react-native";
import { openDirections } from "@/components/JanazahCard";
import { Body, Button, Card, Loading, Message, Screen, Title } from "@/components/ui";
import { deleteJanazah, useJanazah } from "@/lib/data";
import { distanceMiles } from "@/lib/geo";
import { useSession } from "@/lib/session";
import { useColors } from "@/lib/theme";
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
  const navigation = useNavigation();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  // Opened from a shared link there's no history, so offer a way to the list.
  const header = (
    <Stack.Screen
      options={{
        title: janazah?.name ?? "Janazah",
        headerLeft: navigation.canGoBack()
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
        <Loading />
      </Screen>
    );
  }
  if (error) {
    return (
      <Screen>
        {header}
        <Message tone="error">{error}</Message>
        <Button title="See all janazahs" variant="secondary" onPress={() => router.replace("/")} />
      </Screen>
    );
  }
  if (!janazah) {
    return (
      <Screen>
        {header}
        <Message>This janazah was removed or the link is wrong</Message>
        <Button title="See all janazahs" onPress={() => router.replace("/")} />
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
      <Card style={{ gap: 16 }}>
        <Title>{janazah.name}</Title>
        <View style={{ gap: 2 }}>
          <Text style={{ color: c.accentText, fontSize: 17, fontWeight: "600" }}>{fullWhen(janazah.startsAt)}</Text>
          {passed ? null : <Body muted>{fromNow(janazah.startsAt)}</Body>}
        </View>
        <View style={{ gap: 2 }}>
          <Text style={{ color: c.text, fontSize: 16, fontWeight: "600" }}>{janazah.mosqueName}</Text>
          <Body>
            {janazah.address}, {janazah.postcode}
          </Body>
          {home ? (
            <Body muted>
              {distanceMiles(home, janazah).toFixed(1)} miles from {home.postcode}
            </Body>
          ) : null}
        </View>
        {janazah.notes ? <Body>{janazah.notes}</Body> : null}
      </Card>
      <Button title="Directions" onPress={() => openDirections(janazah)} />
      <Button title="Share" variant="secondary" onPress={() => share(janazah)} />
      {feedback ? <Message tone={feedback.tone}>{feedback.text}</Message> : null}
      {user && (user.uid === janazah.postedBy || isAdmin) ? (
        <Button title={confirming ? "Tap again to delete" : "Delete"} variant="danger" loading={deleting} onPress={remove} />
      ) : null}
    </Screen>
  );
}
