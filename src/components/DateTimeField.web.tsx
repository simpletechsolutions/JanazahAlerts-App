import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, useColorScheme, View } from "react-native";
import { font, radius, useColors } from "@/lib/theme";
import { fromUkInput, toUkInput } from "@/lib/when";

type Props = { label: string; value: Date; onChange: (d: Date) => void; error?: string };

/** Date and time input in UK time, using the browser's own picker. An incomplete value is reported as an Invalid Date. */
export function DateTimeField({ label, value, onChange, error }: Props) {
  const c = useColors();
  const scheme = useColorScheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={[font.small, { color: c.text, fontWeight: "600" }]}>{label}</Text>
      <input
        type="datetime-local"
        aria-label={label}
        aria-invalid={!!error}
        value={toUkInput(value)}
        onChange={(e) => onChange(fromUkInput(e.target.value))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          boxSizing: "border-box",
          width: "100%",
          height: 52,
          padding: `0 ${focused ? 13 : 14}px`, // the thicker border mustn't move the text
          backgroundColor: c.surface,
          color: c.text,
          border: `${focused ? 2 : 1}px solid ${error ? c.danger : focused ? c.accent : c.borderStrong}`,
          outline: "none",
          borderRadius: radius.input,
          fontFamily: "system-ui, sans-serif",
          fontSize: 16,
          colorScheme: scheme === "dark" ? "dark" : "light",
        }}
      />
      {error ? (
        <View style={{ flexDirection: "row", gap: 6 }}>
          <Ionicons name="alert-circle" size={16} color={c.danger} style={{ marginTop: 2 }} />
          <Text style={[font.small, { color: c.danger, flex: 1 }]}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}
