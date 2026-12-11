import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable, Text, useColorScheme, View } from "react-native";
import { radius, useColors } from "@/lib/theme";
import { formatWhen } from "./JanazahCard";

type Props = { label: string; value: Date; onChange: (d: Date) => void; error?: string };

/** Date and time input. Android: a date dialog then a time dialog. iOS: tap to show an inline picker. */
export function DateTimeField({ label, value, onChange, error }: Props) {
  const c = useColors();
  const scheme = useColorScheme();
  const [open, setOpen] = useState(false);

  const pickAndroid = () =>
    DateTimePickerAndroid.open({
      value,
      mode: "date",
      onValueChange: (_, day) =>
        DateTimePickerAndroid.open({
          value,
          mode: "time",
          onValueChange: (_, time) => {
            const d = new Date(day);
            d.setHours(time.getHours(), time.getMinutes(), 0, 0);
            onChange(d);
          },
        }),
    });

  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.text, fontSize: 14, fontWeight: "600" }}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatWhen(value)}`}
        onPress={Platform.OS === "android" ? pickAndroid : () => setOpen(!open)}
        style={{
          backgroundColor: c.surface,
          borderWidth: 1,
          borderColor: error ? c.danger : c.borderStrong,
          borderRadius: radius.input,
          paddingHorizontal: 14,
          minHeight: 48,
          justifyContent: "center",
        }}
      >
        <Text style={{ color: c.text, fontSize: 16 }}>{formatWhen(value)}</Text>
      </Pressable>
      {open && Platform.OS === "ios" ? (
        <DateTimePicker
          value={value}
          mode="datetime"
          display="inline"
          accentColor={c.accent}
          themeVariant={scheme === "dark" ? "dark" : "light"}
          onValueChange={(_, d) => onChange(d)}
        />
      ) : null}
      {error ? <Text style={{ color: c.danger, fontSize: 13 }}>{error}</Text> : null}
    </View>
  );
}
