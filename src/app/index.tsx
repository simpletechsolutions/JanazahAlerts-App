import { Placeholder } from "@/components/Placeholder";

export default function Screen() {
  return <Placeholder title="Janazah list" note="Near me / All tabs and janazah cards go here." links={[{ label: "Postcode prompt", href: "/postcode" }, { label: "Sample janazah", href: "/janazah/sample" }, { label: "Settings", href: "/settings" }, { label: "Mosque sign in", href: "/sign-in" }]} />;
}
