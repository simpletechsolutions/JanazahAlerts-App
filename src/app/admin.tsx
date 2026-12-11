import { Placeholder } from "@/components/Placeholder";

export default function Screen() {
  return <Placeholder title="Requests" note="Approve or reject mosque requests; admins can also post." links={[{ label: "Post a janazah", href: "/post" }]} />;
}
