import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { SessionProvider } from "@/lib/session";
import { useColors } from "@/lib/theme";

export const unstable_settings = { anchor: "(tabs)" }; // keeps the tabs behind a deep-linked screen or pop-up

export default function RootLayout() {
  const c = useColors();
  const base = useColorScheme() === "dark" ? DarkTheme : DefaultTheme;
  // The native root view (body on web) shows through during back transitions; it's white unless set.
  useEffect(() => { SystemUI.setBackgroundColorAsync(c.background); }, [c.background]);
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
          headerStyle: { backgroundColor: c.background },
          headerShadowVisible: false,
          headerTintColor: c.text,
          headerTitleStyle: { fontSize: 20, fontWeight: "700" },
          contentStyle: { backgroundColor: c.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Home" }} />
        <Stack.Screen
          name="postcode"
          options={{
            title: "Your postcode",
            presentation: "transparentModal",
            animation: "fade",
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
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
