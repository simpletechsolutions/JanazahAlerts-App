import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SessionProvider } from "@/lib/session";
import { useColors } from "@/lib/theme";

export default function RootLayout() {
  const c = useColors();
  const base = useColorScheme() === "dark" ? DarkTheme : DefaultTheme;
  // The navigator paints its own background behind screen transitions; without this it's white.
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: c.accent, background: c.background, card: c.surface, text: c.text, border: c.border },
  };
  return (
    <ThemeProvider value={navTheme}>
    <SessionProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.surface },
          headerTintColor: c.text,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: c.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Janazah Alerts" }} />
        <Stack.Screen name="postcode" options={{ title: "Your postcode" }} />
        <Stack.Screen name="janazah/[id]" options={{ title: "Janazah" }} />
        <Stack.Screen name="settings" options={{ title: "Settings" }} />
        <Stack.Screen name="sign-in" options={{ title: "Mosque sign in" }} />
        <Stack.Screen name="request" options={{ title: "Request access" }} />
        <Stack.Screen name="post" options={{ title: "Post a janazah" }} />
        <Stack.Screen name="admin" options={{ title: "Requests" }} />
      </Stack>
    </SessionProvider>
    </ThemeProvider>
  );
}
