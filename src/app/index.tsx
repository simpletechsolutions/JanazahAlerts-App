import { Ionicons } from "@expo/vector-icons";
import { Redirect, router, Stack } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { JanazahCard } from "@/components/JanazahCard";
import { Body, Button, Loading, Message, Screen } from "@/components/ui";
import { useJanazahs } from "@/lib/data";
import { distanceMiles } from "@/lib/geo";
import { useSession } from "@/lib/session";
import { radius, useColors } from "@/lib/theme";

const TABS = [
  { key: "near", label: "Near me" },
  { key: "all", label: "All" },
] as const;

/** "Today", "Tomorrow", or "Sat 12 Dec" (in the device's time zone). */
function dayLabel(d: Date) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (d.toDateString() === new Date().toDateString()) return "Today";
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
}

export default function Home() {
  const c = useColors();
  const { home, homeLoading, isAdmin, mosque, authLoading } = useSession();
  const { janazahs, loading, error } = useJanazahs();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("near");

  if (homeLoading) return null;
  if (!home) return <Redirect href="/postcode" />;

  const canPost = !authLoading && (isAdmin || mosque?.status === "approved");
  const shown = janazahs
    .map((j) => ({ j, miles: distanceMiles(home, j) }))
    .filter((x) => tab === "all" || x.miles <= home.radiusMiles);
  // `shown` is soonest first, so the Map keeps the days in order.
  const days = new Map<string, typeof shown>();
  for (const x of shown) {
    const label = dayLabel(x.j.startsAt);
    days.set(label, [...(days.get(label) ?? []), x]);
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Settings"
              onPress={() => router.push("/settings")}
              style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", marginRight: 4 }}
            >
              <Ionicons name="settings-outline" size={24} color={c.text} />
            </Pressable>
          ),
        }}
      />

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <Text style={{ color: c.textSecondary, fontSize: 15, flexShrink: 1 }}>
          Near <Text style={{ color: c.text, fontWeight: "700" }}>{home.postcode}</Text> · within {home.radiusMiles} mi
        </Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Change postcode"
          onPress={() => router.push("/postcode")}
          style={{ minHeight: 44, minWidth: 44, alignItems: "flex-end", justifyContent: "center" }}
        >
          <Text style={{ color: c.accentText, fontSize: 15, fontWeight: "600" }}>Change</Text>
        </Pressable>
      </View>

      {canPost ? <Button title="Post a janazah" onPress={() => router.push("/post")} /> : null}

      <View
        accessibilityRole="tablist"
        style={{ flexDirection: "row", backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: radius.pill, padding: 4 }}
      >
        {TABS.map(({ key, label }) => {
          const selected = tab === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              aria-selected={selected}
              onPress={() => setTab(key)}
              style={{ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: radius.pill, backgroundColor: selected ? c.accent : "transparent" }}
            >
              <Text style={{ color: selected ? "#FFFFFF" : c.textSecondary, fontSize: 15, fontWeight: "700" }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <Loading />
      ) : error ? (
        <Message tone="error">Couldn't load janazahs. {error}</Message>
      ) : shown.length === 0 ? (
        <View style={{ gap: 12, paddingVertical: 24, alignItems: "center" }}>
          <Body muted>
            {tab === "near"
              ? `No upcoming janazahs within ${home.radiusMiles} miles of ${home.postcode}.`
              : "No upcoming janazahs yet."}
          </Body>
          {tab === "near" ? <Button title="See all" variant="secondary" onPress={() => setTab("all")} /> : null}
        </View>
      ) : (
        [...days].map(([label, items]) => (
          <View key={label} style={{ gap: 12 }}>
            <Text accessibilityRole="header" style={{ color: c.text, fontSize: 16, fontWeight: "700", marginTop: 4 }}>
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
