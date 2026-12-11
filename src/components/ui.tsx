import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { radius, useColors } from "@/lib/theme";

/** Page wrapper: scrolls, and stays a readable column (max 640px) centred on wide web screens. */
export function Screen({ children }: { children: ReactNode }) {
  const c = useColors();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ width: "100%", maxWidth: 640, alignSelf: "center", gap: 12 }}>{children}</View>
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const c = useColors();
  return (
    <View
      style={[
        { backgroundColor: c.surface, borderRadius: radius.card, borderWidth: 1, borderColor: c.border, padding: 16, gap: 8 },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Title({ children }: { children: ReactNode }) {
  const c = useColors();
  return <Text style={{ color: c.text, fontSize: 22, fontWeight: "700" }}>{children}</Text>;
}

export function Body({ children, muted }: { children: ReactNode; muted?: boolean }) {
  const c = useColors();
  return <Text style={{ color: muted ? c.textSecondary : c.text, fontSize: 15, lineHeight: 21 }}>{children}</Text>;
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, variant = "primary", loading, disabled }: ButtonProps) {
  const c = useColors();
  const bg = { primary: c.accent, secondary: c.accentSoft, danger: c.dangerSoft }[variant];
  const fg = { primary: "#FFFFFF", secondary: c.onAccentSoft, danger: c.danger }[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy: loading }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => ({
        backgroundColor: bg,
        borderRadius: radius.pill,
        minHeight: 48,
        paddingHorizontal: 20,
        alignItems: "center",
        justifyContent: "center",
        opacity: off ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={{ color: fg, fontSize: 16, fontWeight: "700" }}>{title}</Text>}
    </Pressable>
  );
}

/** Labelled text input with an optional error under it. */
export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string | null }) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.text, fontSize: 14, fontWeight: "600" }}>{label}</Text>
      <TextInput
        placeholderTextColor={c.textSecondary}
        accessibilityLabel={label}
        {...input}
        style={{
          backgroundColor: c.surface,
          color: c.text,
          borderWidth: 1,
          borderColor: error ? c.danger : c.borderStrong,
          borderRadius: radius.input,
          paddingHorizontal: 14,
          minHeight: 48,
          fontSize: 16,
          ...(input.multiline && { paddingVertical: 12, minHeight: 96, textAlignVertical: "top" as const }),
        }}
      />
      {error ? <Text style={{ color: c.danger, fontSize: 13 }}>{error}</Text> : null}
    </View>
  );
}

/** Inline status message. Use this instead of Alert.alert, which does nothing on web. */
export function Message({ tone = "info", children }: { tone?: "info" | "success" | "error" | "warning"; children: ReactNode }) {
  const c = useColors();
  const [bg, fg] = {
    info: [c.accentSoft, c.onAccentSoft],
    success: [c.successSoft, c.success],
    error: [c.dangerSoft, c.danger],
    warning: [c.warningSoft, c.warning],
  }[tone];
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: bg, borderRadius: radius.input, padding: 12 }}>
      <Text style={{ color: fg, fontSize: 14, lineHeight: 20 }}>{children}</Text>
    </View>
  );
}

export function Loading() {
  const c = useColors();
  return <ActivityIndicator style={{ marginTop: 40 }} color={c.accent} />;
}
