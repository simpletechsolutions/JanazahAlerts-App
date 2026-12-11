import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { font, radius, shadow, space, useColors } from "@/lib/theme";

type IconName = keyof typeof Ionicons.glyphMap;

/** Page wrapper: scrolls, and stays a readable column (max 640px) centred on wide web screens. */
export function Screen({ children }: { children: ReactNode }) {
  const c = useColors();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <View style={{ width: "100%", maxWidth: 640, alignSelf: "center", gap: space.md }}>{children}</View>
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const c = useColors();
  return (
    <View
      style={[
        { backgroundColor: c.surface, borderRadius: radius.card, borderWidth: 1, borderColor: c.border, padding: space.lg, gap: space.sm },
        shadow.card,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Title({ children }: { children: ReactNode }) {
  const c = useColors();
  return <Text style={[font.title, { color: c.text }]}>{children}</Text>;
}

export function Body({ children, muted }: { children: ReactNode; muted?: boolean }) {
  const c = useColors();
  return <Text style={[font.body, { color: muted ? c.textSecondary : c.text }]}>{children}</Text>;
}

/** Heading above a group of cards, with an optional text link on the right. */
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md, marginTop: space.sm }}>
      <Text accessibilityRole="header" style={[font.heading, { color: c.text, flexShrink: 1 }]}>
        {title}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="link"
          onPress={onAction}
          style={({ pressed }) => ({ minHeight: 44, minWidth: 44, alignItems: "flex-end", justifyContent: "center", opacity: pressed ? 0.85 : 1 })}
        >
          <Text style={{ color: c.accentText, fontSize: 15, fontWeight: "600" }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, variant = "primary", icon, loading, disabled }: ButtonProps) {
  const c = useColors();
  const [bg, fg] = {
    primary: [c.accent, "#FFFFFF"],
    secondary: [c.accentSoft, c.onAccentSoft],
    ghost: ["transparent", c.accentText],
    danger: [c.dangerSoft, c.danger],
  }[variant];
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
        minHeight: 52,
        paddingHorizontal: 20,
        flexDirection: "row",
        gap: space.sm,
        alignItems: "center",
        justifyContent: "center",
        opacity: off ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
          <Text style={[font.bodyStrong, { color: fg, fontWeight: "700" }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

/** Labelled text input with an optional error under it. */
export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string | null }) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={[font.small, { color: c.text, fontWeight: "600" }]}>{label}</Text>
      <TextInput
        placeholderTextColor={c.textSecondary}
        accessibilityLabel={label}
        {...input}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={{
          backgroundColor: c.surface,
          color: c.text,
          borderWidth: focused ? 2 : 1,
          borderColor: error ? c.danger : focused ? c.accent : c.borderStrong,
          borderRadius: radius.input,
          paddingHorizontal: focused ? 13 : 14, // the thicker border mustn't move the text
          minHeight: 52,
          fontSize: 16,
          // The accent border is the focus ring on web. Chrome's "auto" outline ignores width 0, so set the style too.
          outlineStyle: "solid",
          outlineWidth: 0,
          ...(input.multiline && { paddingVertical: 12, minHeight: 96, textAlignVertical: "top" as const }),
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

type SegmentedProps<K extends string> = {
  options: readonly { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
};

/** Pill-shaped switch between two or three views. */
export function Segmented<K extends string>({ options, value, onChange }: SegmentedProps<K>) {
  const c = useColors();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: "row", backgroundColor: c.segmentTrack, borderRadius: radius.pill, padding: space.xs }}>
      {options.map(({ key, label }) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            aria-selected={selected}
            onPress={() => onChange(key)}
            style={({ pressed }) => [
              {
                flex: 1,
                minHeight: 44,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: radius.pill,
                backgroundColor: selected ? c.segmentSelected : "transparent",
                opacity: pressed ? 0.85 : 1,
              },
              selected && shadow.card,
            ]}
          >
            <Text style={{ color: selected ? c.text : c.textSecondary, fontSize: 15, fontWeight: selected ? "700" : "600" }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Inline status message. Use this instead of Alert.alert, which does nothing on web. */
export function Message({ tone = "info", children }: { tone?: "info" | "success" | "error" | "warning"; children: ReactNode }) {
  const c = useColors();
  const [bg, fg, icon] = (
    {
      info: [c.accentSoft, c.onAccentSoft, "information-circle"],
      success: [c.successSoft, c.success, "checkmark-circle"],
      error: [c.dangerSoft, c.danger, "alert-circle"],
      warning: [c.warningSoft, c.warning, "warning"],
    } as const
  )[tone];
  return (
    <View accessibilityRole="alert" style={{ flexDirection: "row", gap: 10, backgroundColor: bg, borderRadius: radius.input, padding: 14 }}>
      <Ionicons name={icon} size={20} color={fg} />
      <Text style={[font.small, { color: fg, flex: 1 }]}>{children}</Text>
    </View>
  );
}

type EmptyProps = {
  icon: IconName;
  title: string;
  body?: string;
  action?: { title: string; onPress: () => void };
};

/** Nothing to show: says what happened and offers the next step. */
export function Empty({ icon, title, body, action }: EmptyProps) {
  const c = useColors();
  return (
    <Card style={{ alignItems: "center", padding: space.xxl, gap: space.md }}>
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.accentSoft, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={icon} size={26} color={c.onAccentSoft} />
      </View>
      <Text style={[font.heading, { color: c.text, textAlign: "center" }]}>{title}</Text>
      {body ? <Text style={[font.small, { color: c.textSecondary, textAlign: "center" }]}>{body}</Text> : null}
      {action ? <Button variant="secondary" title={action.title} onPress={action.onPress} /> : null}
    </Card>
  );
}

/** Placeholder shaped like a JanazahCard, shown while the list loads. Render three. */
export function CardSkeleton() {
  const c = useColors();
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const to = (toValue: number) => Animated.timing(opacity, { toValue, duration: 600, useNativeDriver: Platform.OS !== "web" });
    const pulse = Animated.loop(Animated.sequence([to(0.5), to(1)]));
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);
  return (
    <Animated.View accessible accessibilityLabel="Loading janazahs" style={{ opacity }}>
      <Card style={{ flexDirection: "row", gap: space.md }}>
        <View style={{ width: 68, height: 68, borderRadius: radius.input, backgroundColor: c.surfaceMuted }} />
        <View style={{ flex: 1, justifyContent: "center", gap: 10 }}>
          {(["70%", "50%", "40%"] as const).map((width) => (
            <View key={width} style={{ width, height: 14, borderRadius: 7, backgroundColor: c.surfaceMuted }} />
          ))}
        </View>
      </Card>
    </Animated.View>
  );
}

/** The app icon with its wide white margin cropped off. */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <Image source={require("../../assets/icon.png")} style={{ width: size, height: size, transform: [{ scale: 1.5 }] }} />
    </View>
  );
}

export function Loading() {
  const c = useColors();
  return <ActivityIndicator style={{ marginTop: 40 }} color={c.accent} />;
}
