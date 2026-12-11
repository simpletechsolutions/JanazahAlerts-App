import { Placeholder } from "@/components/Placeholder";

export default function Screen() {
  return <Placeholder title="Request access" note="Mosque details, then the waiting screen until an admin approves." links={[{ label: "Post a janazah (once approved)", href: "/post" }]} />;
}
