import { Linking, Platform, Pressable, Text, View } from "react-native";
import type { Janazah } from "@/lib/types";
import { radius, useColors } from "@/lib/theme";
import { Button } from "./ui";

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

/** One janazah: name, mosque, when, where, distance and a Directions button. */
export function JanazahCard({ janazah: j, distanceMiles, onPress }: Props) {
  const c = useColors();
  // Directions sits outside the Pressable: a button inside a button is invalid HTML on web.
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: radius.card, borderWidth: 1, borderColor: c.border, padding: 16, gap: 10 }}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? "link" : undefined}
        style={({ pressed }) => ({ gap: 6, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: "700", flexShrink: 1 }}>{j.name}</Text>
          {distanceMiles !== undefined ? (
            <Text style={{ color: c.textSecondary, fontSize: 14 }}>{distanceMiles.toFixed(1)} mi</Text>
          ) : null}
        </View>
        <Text style={{ color: c.accentText, fontSize: 15, fontWeight: "600" }}>{formatWhen(j.startsAt)}</Text>
        <Text style={{ color: c.text, fontSize: 15 }}>{j.mosqueName}</Text>
        <Text style={{ color: c.textSecondary, fontSize: 14 }}>
          {j.address}, {j.postcode}
        </Text>
        {j.notes ? <Text style={{ color: c.textSecondary, fontSize: 14 }}>{j.notes}</Text> : null}
      </Pressable>
      <Button title="Directions" variant="secondary" onPress={() => openDirections(j)} />
    </View>
  );
}
