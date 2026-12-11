import { useColorScheme, type TextStyle } from "react-native";

// Same accent as the Janazah Alerts brand (vault note: Hackathon/Design/Theme).
const light = {
  background: "#F4F6F9",
  surface: "#FFFFFF",
  surfaceMuted: "#EDF1F6",
  border: "#E2E7EE",
  borderStrong: "#7C868F",
  text: "#11181C",
  textSecondary: "#55606A",
  accent: "#1068E9", // fills and icons; for blue text use accentText
  accentText: "#0B5BD3",
  accentSoft: "#E6F0FE",
  onAccentSoft: "#0B4FB8",
  successSoft: "#ECFDF3",
  success: "#067647",
  dangerSoft: "#FEF3F2",
  danger: "#B42318",
  warningSoft: "#FFFAEB",
  warning: "#A54105",
  hero: "#0B2F66", // navy panel on Home and details
  onHero: "#FFFFFF",
  onHeroMuted: "#C7DBF7",
  scrim: "rgba(8,24,52,0.55)",
  segmentTrack: "#E7ECF3",
  segmentSelected: "#FFFFFF",
};

const dark: typeof light = {
  background: "#0E1115",
  surface: "#171B20",
  surfaceMuted: "#20252B",
  border: "#2A3038",
  borderStrong: "#69727C",
  text: "#ECEEF1",
  textSecondary: "#A3ABB5",
  accent: "#1068E9",
  accentText: "#6CB4F8",
  accentSoft: "#10294A",
  onAccentSoft: "#CFE4FD",
  successSoft: "#0F2E1E",
  success: "#47CD89",
  dangerSoft: "#3A1D1B",
  danger: "#FDA29B",
  warningSoft: "#3A2A0B",
  warning: "#FDB022",
  hero: "#10294A",
  onHero: "#FFFFFF",
  onHeroMuted: "#B7CCEA",
  scrim: "rgba(5,8,12,0.68)",
  segmentTrack: "#20252B",
  segmentSelected: "#333B45",
};

export type Colors = typeof light;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { input: 14, card: 20, sheet: 28, pill: 999 };

/** System font. Spread into a Text style and add a colour. */
export const font = {
  display: { fontSize: 28, lineHeight: 34, fontWeight: "700", letterSpacing: -0.4 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: "700", letterSpacing: -0.2 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 23, fontWeight: "400" },
  bodyStrong: { fontSize: 16, lineHeight: 23, fontWeight: "600" },
  small: { fontSize: 14, lineHeight: 20, fontWeight: "400" },
  label: { fontSize: 12, lineHeight: 16, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
} satisfies Record<string, TextStyle>;

/** `boxShadow` works on iOS, Android and web in RN 0.88 (Android 9+; older shows just the border). */
export const shadow = {
  card: { boxShadow: "0px 1px 2px rgba(16,24,40,0.05), 0px 6px 16px rgba(16,24,40,0.06)" },
  raised: { boxShadow: "0px 12px 40px rgba(5,12,28,0.28)" },
};

export function useColors(): Colors {
  return useColorScheme() === "dark" ? dark : light;
}
