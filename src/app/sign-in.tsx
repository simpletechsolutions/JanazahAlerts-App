import { Placeholder } from "@/components/Placeholder";

export default function Screen() {
  return <Placeholder title="Mosque sign in" note="Email and password sign in or sign up." links={[{ label: "Request access", href: "/request" }, { label: "Admin requests", href: "/admin" }]} />;
}
