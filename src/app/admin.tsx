import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { Body, Button, Card, Loading, Message, Screen } from "@/components/ui";
import { setMosqueStatus, useMosques } from "@/lib/data";
import { useSession } from "@/lib/session";
import { radius, useColors } from "@/lib/theme";
import type { Mosque, MosqueStatus } from "@/lib/types";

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
  const c = useColors();
  const { mosques, loading, error } = useMosques();
  const [tab, setTab] = useState<MosqueStatus>("pending");
  const count = (status: MosqueStatus) => mosques.filter((m) => m.status === status).length;

  return (
    <Screen>
      <Button title="Post a janazah" onPress={() => router.push("/post")} />
      <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: 4, padding: 4, backgroundColor: c.surface, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border }}>
        {TABS.map((t) => {
          const selected = t.status === tab;
          return (
            <Pressable
              key={t.status}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              aria-selected={selected}
              onPress={() => setTab(t.status)}
              style={{ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: radius.pill, backgroundColor: selected ? c.accentSoft : "transparent" }}
            >
              <Text style={{ color: selected ? c.onAccentSoft : c.textSecondary, fontSize: 14, fontWeight: "700" }}>
                {t.status === "pending" && !loading && !error ? `${t.label} (${count("pending")})` : t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <Loading />
      ) : error ? (
        <Message tone="error">{error}</Message>
      ) : (
        <>
          {count(tab) === 0 ? <Body muted>No {tab} requests.</Body> : null}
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
    <Button
      title={confirming ? confirmTitle : title}
      variant="danger"
      loading={saving === "rejected"}
      disabled={saving !== null}
      onPress={() => (confirming ? save("rejected") : setConfirming(true))}
    />
  );

  return (
    <Card>
      <Text style={{ color: c.text, fontSize: 18, fontWeight: "700" }}>{m.name}</Text>
      <Body>
        {m.address}, {m.postcode}
      </Body>
      <View>
        <Pressable
          accessibilityRole="link"
          onPress={() => Linking.openURL(`tel:${m.phone.replace(/\s/g, "")}`).catch(() => setError("Couldn't open the phone app."))}
          style={{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }}
        >
          <Text style={{ color: c.accentText, fontSize: 15, fontWeight: "600" }}>{m.phone}</Text>
        </Pressable>
        <Body>{m.email}</Body>
      </View>
      <Body muted>Requested {requestedWhen(m.createdAt)}</Body>
      {error ? <Message tone="error">{error}</Message> : null}
      <View style={{ gap: 8, marginTop: 4 }}>
        {m.status !== "approved" ? (
          <Button title="Approve" loading={saving === "approved"} disabled={saving !== null} onPress={() => save("approved")} />
        ) : null}
        {m.status === "pending" ? dangerButton("Reject", "Tap again to reject") : null}
        {m.status === "approved" ? dangerButton("Revoke", "Tap again to revoke") : null}
      </View>
    </Card>
  );
}

/** "just now", "5 minutes ago", "2 hours ago", then "on 9 Dec 2026". */
function requestedWhen(d: Date) {
  const minutes = Math.floor((Date.now() - d.getTime()) / 60000);
  const ago = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  if (minutes < 1) return "just now";
  if (minutes < 60) return ago(minutes, "minute");
  if (minutes < 24 * 60) return ago(Math.floor(minutes / 60), "hour");
  return `on ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
}
