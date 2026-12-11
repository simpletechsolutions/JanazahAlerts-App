import { Ionicons } from "@expo/vector-icons";
import { Linking, Platform, Pressable, Text, View } from "react-native";
import type { Janazah } from "@/lib/types";
import { font, radius, space, useColors } from "@/lib/theme";
import { shortDayLabel } from "@/lib/when";
import { Card } from "./ui";

/** "Fri 11 Dec, 1:30 pm" */
export const formatWhen = (d: Date) =>
  d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

export function openDirections(j: Pick<Janazah, "lat" | "lng">) {
  const dest = `${j.lat},${j.lng}`;
  const url =
    Platform.OS === "ios"
      ? `http://maps.apple.com/?daddr=${dest}`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
  if (Platform.OS === "web") window.open(url, "_blank", "noopener");
  else Linking.openURL(url);
}

type Props = { janazah: Janazah; distanceMiles?: number; onPress?: () => void };

/** One janazah: a time tile, who and where, then postcode, distance and a Directions button. */
export function JanazahCard({ janazah: j, distanceMiles, onPress }: Props) {
  const c = useColors();
  const miles = distanceMiles?.toFixed(1);
  const tile = { color: c.onAccentSoft, fontSize: 12, lineHeight: 16 } as const;
  const hour = j.startsAt.getHours();
  // Directions sits outside the Pressable: a button inside a button is invalid HTML on web.
  return (
    <Card style={{ gap: space.md }}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? "link" : undefined}
        accessibilityLabel={[j.name, formatWhen(j.startsAt), j.mosqueName, miles && `${miles} miles away`].filter(Boolean).join(", ")}
        style={({ pressed }) => ({ flexDirection: "row", gap: space.md, opacity: pressed ? 0.85 : 1 })}
      >
        <View style={{ width: 68, alignSelf: "flex-start", alignItems: "center", backgroundColor: c.accentSoft, borderRadius: radius.input, padding: space.sm }}>
          <Text style={{ color: c.onAccentSoft, fontSize: 18, lineHeight: 24, fontWeight: "700" }}>
            {hour % 12 || 12}:{String(j.startsAt.getMinutes()).padStart(2, "0")}
          </Text>
          <Text style={[tile, { fontWeight: "700" }]}>{hour < 12 ? "AM" : "PM"}</Text>
          <Text style={[tile, { fontWeight: "600", marginTop: space.xs }]}>{shortDayLabel(j.startsAt)}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[font.heading, { color: c.text }]}>{j.name}</Text>
          <Text style={[font.small, { color: c.text }]}>{j.mosqueName}</Text>
          {j.notes ? (
            <Text numberOfLines={2} style={[font.small, { color: c.textSecondary }]}>
              {j.notes}
            </Text>
          ) : null}
        </View>
      </Pressable>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, borderTopWidth: 1, borderTopColor: c.border, paddingTop: space.md }}>
        <Ionicons name="location-outline" size={18} color={c.textSecondary} />
        <Text style={[font.small, { color: c.textSecondary, flex: 1 }]}>
          {j.postcode}
          {miles ? ` · ${miles} mi` : ""}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => openDirections(j)}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            height: 44,
            paddingHorizontal: space.lg,
            borderRadius: radius.pill,
            backgroundColor: c.accentSoft,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Ionicons name="navigate-outline" size={18} color={c.onAccentSoft} />
          <Text style={{ color: c.onAccentSoft, fontSize: 14, fontWeight: "700" }}>Directions</Text>
        </Pressable>
      </View>
    </Card>
  );
}
