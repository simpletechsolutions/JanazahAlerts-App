import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { Pressable, Text, View, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo } from "@/components/ui";
import { useColors } from "@/lib/theme";

export default function TabsLayout() {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();

  /** The selected tab gets a filled icon in a pill, so colour isn't the only cue. */
  const icon =
    (name: "home" | "list") =>
    ({ focused, color }: { focused: boolean; color: ColorValue }) => (
      <View style={{ width: 56, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: focused ? c.accentSoft : "transparent" }}>
        <Ionicons name={focused ? name : `${name}-outline`} size={22} color={color as string} />
      </View>
    );

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: c.background },
        headerShadowVisible: false,
        headerTitleAlign: "left",
        headerTitleStyle: { color: c.text, fontSize: 20, fontWeight: "700" },
        headerRight: () => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={() => router.push("/settings")}
            style={({ pressed }) => ({ width: 44, height: 44, alignItems: "center", justifyContent: "center", marginRight: 8, opacity: pressed ? 0.85 : 1 })}
          >
            <Ionicons name="settings-outline" size={24} color={c.text} />
          </Pressable>
        ),
        sceneStyle: { backgroundColor: c.background },
        tabBarActiveTintColor: c.accentText,
        tabBarInactiveTintColor: c.textSecondary,
        // The default height clips the label under the 30px pill.
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border, height: 64 + bottom },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarLabelPosition: "below-icon", // also on wide web screens, so the pill looks the same
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          headerTitle: () => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Logo />
              <Text accessibilityRole="header" style={{ color: c.text, fontSize: 20, fontWeight: "700" }}>
                Janazah Alerts
              </Text>
            </View>
          ),
          tabBarIcon: icon("home"),
        }}
      />
      <Tabs.Screen name="janazahs" options={{ title: "Janazahs", tabBarIcon: icon("list") }} />
    </Tabs>
  );
}
