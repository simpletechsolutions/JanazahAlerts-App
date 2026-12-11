import { Text, useColorScheme, View } from "react-native";
import { radius, useColors } from "@/lib/theme";

type Props = { label: string; value: Date; onChange: (d: Date) => void; error?: string };

/** Local time as `YYYY-MM-DDTHH:mm`, or "" while the input is incomplete (which leaves the typed parts alone). */
function toInputValue(d: Date) {
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** Date and time input using the browser's own picker. An incomplete value is reported as an Invalid Date. */
export function DateTimeField({ label, value, onChange, error }: Props) {
  const c = useColors();
  const scheme = useColorScheme();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.text, fontSize: 14, fontWeight: "600" }}>{label}</Text>
      <input
        type="datetime-local"
        aria-label={label}
        aria-invalid={!!error}
        value={toInputValue(value)}
        onChange={(e) => onChange(new Date(e.target.value))}
        style={{
          boxSizing: "border-box",
          width: "100%",
          height: 48,
          padding: "0 14px",
          backgroundColor: c.surface,
          color: c.text,
          border: `1px solid ${error ? c.danger : c.borderStrong}`,
          borderRadius: radius.input,
          fontFamily: "system-ui, sans-serif",
          fontSize: 16,
          colorScheme: scheme === "dark" ? "dark" : "light",
        }}
      />
      {error ? <Text style={{ color: c.danger, fontSize: 13 }}>{error}</Text> : null}
    </View>
  );
}
