import { useColorScheme } from "react-native";

// Same colour values as the Janazah Alerts brand (vault note: Hackathon/Design/Theme).
const light = {
  background: "#F3F5F8",
  surface: "#FFFFFF",
  surfaceMuted: "#F1F4F8",
  border: "#E3E7ED",
  borderStrong: "#8A939B",
  text: "#11181C",
  textSecondary: "#5F6870",
  accent: "#1068E9",
  accentText: "#0B5BD3",
  accentSoft: "#E6F0FE",
  onAccentSoft: "#0B4FB8",
  successSoft: "#ECFDF3",
  success: "#067647",
  dangerSoft: "#FEF3F2",
  danger: "#B42318",
  warningSoft: "#FFFAEB",
  warning: "#B54708",
};

const dark: typeof light = {
  background: "#0E1115",
  surface: "#171B20",
  surfaceMuted: "#20252B",
  border: "#2A3038",
  borderStrong: "#69727C",
  text: "#ECEEF1",
  textSecondary: "#9BA3AD",
  accent: "#1068E9",
  accentText: "#4AA8F7",
  accentSoft: "#10294A",
  onAccentSoft: "#CFE4FD",
  successSoft: "#0F2E1E",
  success: "#47CD89",
  dangerSoft: "#3A1D1B",
  danger: "#FDA29B",
  warningSoft: "#3A2A0B",
  warning: "#FDB022",
};

export type Colors = typeof light;
export const radius = { input: 12, card: 20, pill: 999 };

export function useColors(): Colors {
  return useColorScheme() === "dark" ? dark : light;
}
