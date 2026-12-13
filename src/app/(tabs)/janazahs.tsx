import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { JanazahCard } from "@/components/JanazahCard";
import { Button, CardSkeleton, Empty, Message, Screen, Segmented } from "@/components/ui";
import { useJanazahs } from "@/lib/data";
import { distanceMiles } from "@/lib/geo";
import { usePostcodePrompt } from "@/lib/postcodePrompt";
import { useSession } from "@/lib/session";
import { font, radius, space, useColors } from "@/lib/theme";
import { dayLabel } from "@/lib/when";

const TABS = [
  { key: "near", label: "Near me" },
  { key: "all", label: "All" },
] as const;

/** So "b95db" finds "B9 5DB". */
const norm = (s = "") => s.toLowerCase().replace(/\s+/g, "");

export default function Janazahs() {
  const c = useColors();
  const { home, homeLoading } = useSession();
  const { janazahs, loading, error } = useJanazahs();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("near");
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  usePostcodePrompt();

  // Home's "See all janazahs" asks for All. The tab stays mounted, so react to the param, then clear it.
  const { view } = useLocalSearchParams<{ view?: string }>();
  useEffect(() => {
    if (view !== "all") return;
    setTab("all");
    router.setParams({ view: undefined });
  }, [view]);

  if (homeLoading) return null;

  // Without a postcode there's no "near", so show everything.
  const nearOnly = !!home && tab === "near";
  const q = norm(query);
  const shown = janazahs
    .map((j) => ({ j, miles: home ? distanceMiles(home, j) : undefined }))
    .filter((x) => !nearOnly || x.miles! <= home.radiusMiles)
    // There's no town field; a town matches through the address.
    .filter(({ j }) => !q || [j.name, j.mosqueName, j.address, j.postcode].some((s) => norm(s).includes(q)));
  // `shown` is soonest first, so the Map keeps the days in order.
  const days = new Map<string, typeof shown>();
  for (const x of shown) {
    const label = dayLabel(x.j.startsAt);
    days.set(label, [...(days.get(label) ?? []), x]);
  }

  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: space.sm,
          minHeight: 52,
          paddingLeft: space.lg,
          paddingRight: space.xs,
          backgroundColor: c.surface,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: focused ? c.accent : c.borderStrong,
          // A second ring on focus, drawn as a shadow so nothing moves.
          boxShadow: focused ? `0px 0px 0px 1px ${c.accent}` : undefined,
        }}
      >
        <Ionicons name="search" size={20} color={c.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Name, mosque, town or postcode"
          placeholderTextColor={c.textSecondary}
          accessibilityLabel="Search janazahs"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          enterKeyHint="search"
          // The pill is the focus ring on web. Chrome's "auto" outline ignores width 0, so set the style too.
          style={{ flex: 1, minWidth: 0, minHeight: 50, color: c.text, fontSize: 16, outlineStyle: "solid", outlineWidth: 0 }}
        />
        {query ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => setQuery("")}
            style={({ pressed }) => ({ width: 44, height: 44, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.85 : 1 })}
          >
            <Ionicons name="close-circle" size={22} color={c.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {home ? (
        <>
          <Segmented options={TABS} value={tab} onChange={setTab} />
          <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", columnGap: 6 }}>
            <Text style={[font.small, { color: c.textSecondary, flexShrink: 1 }]}>
              {nearOnly ? `Within ${home.radiusMiles} mi of ${home.postcode}` : `All areas · distances from ${home.postcode}`} ·
            </Text>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Change postcode"
              onPress={() => router.push("/postcode")}
              style={({ pressed }) => ({ minHeight: 44, minWidth: 44, justifyContent: "center", opacity: pressed ? 0.85 : 1 })}
            >
              <Text style={[font.small, { color: c.accentText, fontWeight: "600" }]}>Change</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <Button title="Set your postcode to see what's near" variant="secondary" icon="location-outline" onPress={() => router.push("/postcode")} />
      )}

      {loading ? (
        <>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </>
      ) : error ? (
        <Message tone="error">Couldn&apos;t load janazahs. {error}</Message>
      ) : shown.length === 0 ? (
        q ? (
          <Empty
            icon="search"
            title={`No matches for “${query.trim()}”`}
            body={nearOnly ? `Nothing within ${home.radiusMiles} miles matches.` : "Try a name, mosque, town or postcode."}
            action={nearOnly ? { title: "Search all areas", onPress: () => setTab("all") } : { title: "Clear search", onPress: () => setQuery("") }}
          />
        ) : nearOnly ? (
          <Empty
            icon="calendar-outline"
            title="No janazahs near you right now"
            body={`No upcoming janazahs within ${home.radiusMiles} miles of ${home.postcode}.`}
            action={{ title: "See all", onPress: () => setTab("all") }}
          />
        ) : (
          <Empty icon="calendar-outline" title="No upcoming janazahs yet" />
        )
      ) : (
        [...days].map(([label, items]) => (
          <View key={label} style={{ gap: space.md }}>
            <Text accessibilityRole="header" style={[font.label, { color: c.textSecondary }]}>
              {label}
            </Text>
            {items.map(({ j, miles }) => (
              <JanazahCard
                key={j.id}
                janazah={j}
                distanceMiles={miles}
                onPress={() => router.push({ pathname: "/janazah/[id]", params: { id: j.id } })}
              />
            ))}
          </View>
        ))
      )}
    </Screen>
  );
}
