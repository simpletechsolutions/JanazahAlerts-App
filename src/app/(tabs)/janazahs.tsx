import { router } from "expo-router";
import { Text, View } from "react-native";
import { JanazahCard } from "@/components/JanazahCard";
import { CardSkeleton, Empty, Message, Screen } from "@/components/ui";
import { useJanazahs } from "@/lib/data";
import { distanceMiles } from "@/lib/geo";
import { usePostcodePrompt } from "@/lib/postcodePrompt";
import { useSession } from "@/lib/session";
import { font, space, useColors } from "@/lib/theme";
import type { Janazah } from "@/lib/types";
import { dayLabel } from "@/lib/when";

export default function Janazahs() {
  const c = useColors();
  const { home } = useSession();
  const { janazahs, loading, error } = useJanazahs();
  usePostcodePrompt();

  // `janazahs` is soonest first, so the Map keeps the days in order.
  const days = new Map<string, Janazah[]>();
  for (const j of janazahs) {
    const label = dayLabel(j.startsAt);
    days.set(label, [...(days.get(label) ?? []), j]);
  }

  return (
    <Screen>
      {loading ? (
        <>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </>
      ) : error ? (
        <Message tone="error">Couldn't load janazahs. {error}</Message>
      ) : janazahs.length === 0 ? (
        <Empty icon="calendar-outline" title="No upcoming janazahs yet" />
      ) : (
        [...days].map(([label, items]) => (
          <View key={label} style={{ gap: space.md }}>
            <Text accessibilityRole="header" style={[font.label, { color: c.textSecondary }]}>
              {label}
            </Text>
            {items.map((j) => (
              <JanazahCard
                key={j.id}
                janazah={j}
                distanceMiles={home ? distanceMiles(home, j) : undefined}
                onPress={() => router.push({ pathname: "/janazah/[id]", params: { id: j.id } })}
              />
            ))}
          </View>
        ))
      )}
    </Screen>
  );
}
