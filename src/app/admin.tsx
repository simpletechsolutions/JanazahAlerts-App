import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { Body, Button, Card, Empty, Loading, Message, Screen, Segmented } from "@/components/ui";
import { setMosqueStatus, useMosques } from "@/lib/data";
import { useSession } from "@/lib/session";
import { font, space, useColors } from "@/lib/theme";
import type { Mosque, MosqueStatus } from "@/lib/types";
import { ukFormat } from "@/lib/when";

export default function AdminScreen() {
  const { user, isAdmin, authLoading } = useSession();
  if (authLoading) return <Loading />;
  if (!user) return <Redirect href="/sign-in" />;
  if (!isAdmin)
    return (
      <Screen>
        <Message tone="warning">Admins only.</Message>
        <Button title="Back to home" onPress={() => router.replace("/")} />
      </Screen>
    );
  return <Requests />;
}

const TABS: { status: MosqueStatus; label: string }[] = [
  { status: "pending", label: "Pending" },
  { status: "approved", label: "Approved" },
  { status: "rejected", label: "Rejected" },
];

/** Separate component so the admin-only query never runs for anyone else. */
function Requests() {
  const { mosques, loading, error } = useMosques();
  const [tab, setTab] = useState<MosqueStatus>("pending");
  const count = (status: MosqueStatus) => mosques.filter((m) => m.status === status).length;

  return (
    <Screen>
      <Button title="Post a janazah" onPress={() => router.push("/post")} />
      <Segmented
        options={TABS.map((t) => ({
          key: t.status,
          label: t.status === "pending" && !loading && !error ? `${t.label} (${count("pending")})` : t.label,
        }))}
        value={tab}
        onChange={setTab}
      />

      {loading ? (
        <Loading />
      ) : error ? (
        <Message tone="error">{error}</Message>
      ) : (
        <>
          {count(tab) === 0 ? <Empty icon="checkmark-done-outline" title={`No ${tab} requests`} /> : null}
          {/* Every card stays mounted: Firestore moves it to another tab before the server replies,
              and its spinner or error has to survive that (and the move back if the write is refused). */}
          {mosques.map((m) => (
            <RequestCard key={m.uid} mosque={m} hidden={m.status !== tab} />
          ))}
        </>
      )}
    </Screen>
  );
}

function RequestCard({ mosque: m, hidden }: { mosque: Mosque; hidden: boolean }) {
  const c = useColors();
  const [saving, setSaving] = useState<MosqueStatus | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Leaving the tab disarms "Tap again", so one later tap can't reject by surprise.
  if (hidden && confirming) setConfirming(false);
  if (hidden) return null;

  const save = async (status: MosqueStatus) => {
    setSaving(status);
    setConfirming(false);
    setError(null);
    try {
      await setMosqueStatus(m.uid, status);
    } catch (e) {
      setError(`Couldn't update this request. ${(e as Error).message}`);
    } finally {
      setSaving(null);
    }
  };
  // Reject and Revoke both set "rejected", and need a second press.
  const dangerButton = (title: string, confirmTitle: string) => (
    <View style={{ flex: 1 }}>
      <Button
        title={confirming ? confirmTitle : title}
        variant="danger"
        loading={saving === "rejected"}
        disabled={saving !== null}
        onPress={() => (confirming ? save("rejected") : setConfirming(true))}
      />
    </View>
  );

  return (
    <Card>
      <Text style={[font.heading, { color: c.text }]}>{m.name}</Text>
      <View>
        <InfoRow icon="location-outline">
          <Body>
            {m.address}, {m.postcode}
          </Body>
        </InfoRow>
        <Pressable
          accessibilityRole="link"
          onPress={() => Linking.openURL(`tel:${m.phone.replace(/\s/g, "")}`).catch(() => setError("Couldn't open the phone app."))}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <InfoRow icon="call-outline">
            <Text style={[font.bodyStrong, { color: c.accentText }]}>{m.phone}</Text>
          </InfoRow>
        </Pressable>
        <InfoRow icon="mail-outline">
          <Body>{m.email}</Body>
        </InfoRow>
      </View>
      <Text style={[font.small, { color: c.textSecondary }]}>Requested {requestedWhen(m.createdAt)}</Text>
      {error ? <Message tone="error">{error}</Message> : null}
      <View style={{ flexDirection: "row", gap: space.sm, marginTop: space.xs }}>
        {m.status !== "approved" ? (
          <View style={{ flex: 1 }}>
            <Button title="Approve" loading={saving === "approved"} disabled={saving !== null} onPress={() => save("approved")} />
          </View>
        ) : null}
        {m.status === "pending" ? dangerButton("Reject", "Tap again") : null}
        {m.status === "approved" ? dangerButton("Revoke", "Tap again to revoke") : null}
      </View>
    </Card>
  );
}

function InfoRow({ icon, children }: { icon: ComponentProps<typeof Ionicons>["name"]; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, minHeight: 44 }}>
      <Ionicons name={icon} size={20} color={c.textSecondary} />
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

/** "just now", "5 minutes ago", "2 hours ago", then "on 9 Dec 2026". */
function requestedWhen(d: Date) {
  const minutes = Math.floor((Date.now() - d.getTime()) / 60000);
  const ago = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  if (minutes < 1) return "just now";
  if (minutes < 60) return ago(minutes, "minute");
  if (minutes < 24 * 60) return ago(Math.floor(minutes / 60), "hour");
  return `on ${ukFormat(d, { day: "numeric", month: "short", year: "numeric" })}`;
}
