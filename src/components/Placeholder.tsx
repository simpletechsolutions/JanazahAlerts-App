import { Link, type Href } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { radius, useColors } from "@/lib/theme";

type Props = { title: string; note: string; links?: { label: string; href: Href }[] };

// Stand-in for a screen until it is built; keeps every route clickable.
export function Placeholder({ title, note, links = [] }: Props) {
  const c = useColors();
  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <View style={{ backgroundColor: c.surface, borderRadius: radius.card, padding: 16, gap: 6 }}>
        <Text style={{ color: c.text, fontSize: 18, fontWeight: "700" }}>{title}</Text>
        <Text style={{ color: c.textSecondary, fontSize: 14 }}>{note}</Text>
      </View>
      {links.map((l) => (
        <Link key={l.label} href={l.href} style={{ color: c.accentText, fontSize: 16, fontWeight: "600", padding: 8 }}>
          {l.label} →
        </Link>
      ))}
    </ScrollView>
  );
}
