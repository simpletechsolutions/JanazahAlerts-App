import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { JanazahCard } from "@/components/JanazahCard";
import { Button, Card, CardSkeleton, Empty, Message, Screen, SectionHeader } from "@/components/ui";
import { useJanazahs } from "@/lib/data";
import { distanceMiles } from "@/lib/geo";
import { usePostcodePrompt } from "@/lib/postcodePrompt";
import { useSession } from "@/lib/session";
import { font, radius, space, useColors } from "@/lib/theme";

export default function Home() {
  const c = useColors();
  const { home, homeLoading, isAdmin, mosque, authLoading } = useSession();
  const { janazahs, loading, error } = useJanazahs();

  usePostcodePrompt();

  if (homeLoading) return null;

  const canPost = !authLoading && (isAdmin || mosque?.status === "approved");
  // Without a postcode there's no "near", so show the next ones anywhere.
  const next = janazahs
    .map((j) => ({ j, miles: home ? distanceMiles(home, j) : undefined }))
    .filter((x) => !home || x.miles! <= home.radiusMiles)
    .slice(0, 3);
  const seeAll = () => router.navigate("/janazahs");

  return (
    <Screen>
      <View style={{ backgroundColor: c.hero, borderRadius: 24, padding: 20, gap: space.sm, overflow: "hidden" }}>
        <Image
          source={require("../../../assets/backdrop.jpg")}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%", opacity: 0.18 }]}
        />
        <Text accessibilityRole="header" style={[font.display, { color: c.onHero }]}>
          Assalamu alaikum
        </Text>
        <Text style={[font.body, { color: c.onHeroMuted }]}>Janazah prayers near you, so you can attend and make du&apos;a.</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={home ? `Near ${home.postcode}, within ${home.radiusMiles} miles. Change postcode` : "Set your postcode"}
          onPress={() => router.push("/postcode")}
          style={({ pressed }) => ({
            alignSelf: "flex-start",
            flexDirection: "row",
            alignItems: "center",
            gap: space.sm,
            minHeight: 44,
            marginTop: space.sm,
            paddingHorizontal: space.lg,
            borderRadius: radius.pill,
            backgroundColor: "rgba(255,255,255,0.14)",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Ionicons name="location" size={18} color={c.onHero} />
          <Text style={[font.small, { color: c.onHero, fontWeight: "700", flexShrink: 1 }]}>
            {home ? (
              <>
                {home.postcode} · within {home.radiusMiles} mi · <Text style={{ textDecorationLine: "underline" }}>Change</Text>
              </>
            ) : (
              "Set your postcode"
            )}
          </Text>
        </Pressable>
      </View>

      {canPost ? <Button title="Post a janazah" icon="add" onPress={() => router.push("/post")} /> : null}

      <SectionHeader title={home ? "Next near you" : "Coming up"} action="See all" onAction={seeAll} />

      {loading ? (
        <>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </>
      ) : error ? (
        <Message tone="error">Couldn&apos;t load janazahs. {error}</Message>
      ) : next.length === 0 ? (
        home ? (
          <Empty
            icon="calendar-outline"
            title="No janazahs near you right now"
            body={`Nothing coming up within ${home.radiusMiles} miles of ${home.postcode}.`}
            action={{ title: "See all janazahs", onPress: () => router.navigate({ pathname: "/janazahs", params: { view: "all" } }) }}
          />
        ) : (
          <Empty icon="calendar-outline" title="No upcoming janazahs yet" />
        )
      ) : (
        next.map(({ j, miles }) => (
          <JanazahCard
            key={j.id}
            janazah={j}
            distanceMiles={miles}
            onPress={() => router.push({ pathname: "/janazah/[id]", params: { id: j.id } })}
          />
        ))
      )}

      {!authLoading && !canPost ? (
        <Card style={{ gap: space.md }}>
          <View style={{ flexDirection: "row", gap: space.md }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.accentSoft, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="business-outline" size={22} color={c.onAccentSoft} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[font.heading, { color: c.text }]}>Are you a mosque?</Text>
              <Text style={[font.small, { color: c.textSecondary }]}>Post janazahs so your community hears in time.</Text>
            </View>
          </View>
          <Button title="Mosque sign in" variant="secondary" onPress={() => router.push("/sign-in")} />
        </Card>
      ) : null}
    </Screen>
  );
}
