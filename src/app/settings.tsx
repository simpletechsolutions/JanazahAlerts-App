import { Placeholder } from "@/components/Placeholder";

export default function Screen() {
  return <Placeholder title="Settings" note="Change postcode, distance, mosque sign in." links={[{ label: "Change postcode", href: "/postcode" }, { label: "Mosque sign in", href: "/sign-in" }]} />;
}
