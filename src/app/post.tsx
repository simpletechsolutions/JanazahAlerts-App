import { Ionicons } from "@expo/vector-icons";
import { Link, Redirect, router } from "expo-router";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { DateTimeField } from "@/components/DateTimeField";
import { JanazahCard } from "@/components/JanazahCard";
import { Body, Button, Card, Field, Loading, Message, Screen, SectionHeader } from "@/components/ui";
import { postJanazah, useJanazahs } from "@/lib/data";
import { useSession } from "@/lib/session";
import { font, space, useColors } from "@/lib/theme";
import type { Mosque } from "@/lib/types";

const HALF_HOUR = 30 * 60 * 1000;
const MAX_AHEAD = 30 * 24 * 60 * 60 * 1000;

/** The next half hour that's at least an hour away. */
const defaultTime = () => new Date(Math.ceil((Date.now() + 2 * HALF_HOUR) / HALF_HOUR) * HALF_HOUR);

function timeError(d: Date) {
  const t = d.getTime();
  if (Number.isNaN(t)) return "Enter a date and time.";
  if (t <= Date.now()) return "Choose a time in the future.";
  if (t > Date.now() + MAX_AHEAD) return "Choose a time within the next 30 days.";
}

export default function PostScreen() {
  const { user, mosque, isAdmin, authLoading } = useSession();
  const c = useColors();

  if (authLoading) return <Loading />;
  if (!user) return <Redirect href="/sign-in" />;
  if (!isAdmin && mosque?.status !== "approved") return <Redirect href="/request" />;

  return (
    <Screen>
      {isAdmin ? (
        <Card style={{ padding: 0 }}>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/admin")}
            style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: space.md, minHeight: 52, paddingHorizontal: space.lg, opacity: pressed ? 0.85 : 1 })}
          >
            <Ionicons name="people-outline" size={22} color={c.accentText} />
            <Text style={[font.bodyStrong, { color: c.text, flex: 1 }]}>Requests</Text>
            <Ionicons name="chevron-forward" size={20} color={c.textSecondary} />
          </Pressable>
        </Card>
      ) : null}
      <PostForm key={user.uid} mosque={mosque} />
      <MyPosts uid={user.uid} />
    </Screen>
  );
}

function PostForm({ mosque }: { mosque: Mosque | null }) {
  const c = useColors();
  const [name, setName] = useState("");
  const [mosqueName, setMosqueName] = useState(mosque?.name ?? "");
  const [address, setAddress] = useState(mosque?.address ?? "");
  const [postcode, setPostcode] = useState(mosque?.postcode ?? "");
  const [startsAt, setStartsAt] = useState(defaultTime);
  const [notes, setNotes] = useState("");
  const [tried, setTried] = useState(false); // field errors show after the first submit
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postedId, setPostedId] = useState<string | null>(null);

  const errors = {
    name: name.trim() ? undefined : "Enter the name of the deceased.",
    mosqueName: mosqueName.trim() ? undefined : "Enter the mosque name.",
    address: address.trim() ? undefined : "Enter the address.",
    postcode: postcode.trim() ? undefined : "Enter the postcode.",
    startsAt: timeError(startsAt),
  };

  async function submit() {
    if (posting) return;
    setTried(true);
    setError(null);
    setPostedId(null);
    if (Object.values(errors).some(Boolean)) return;
    setPosting(true);
    try {
      setPostedId(await postJanazah({ name, mosqueName, address, postcode, startsAt, notes }));
      setName("");
      setStartsAt(defaultTime());
      setNotes("");
      setTried(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't post. Try again.");
    } finally {
      setPosting(false);
    }
  }

  const shown: Partial<typeof errors> = tried ? errors : {};
  const enter = { returnKeyType: "done", onSubmitEditing: submit } as const;
  const groupLabel = [font.label, { color: c.textSecondary }];
  const nextGroup = [groupLabel, { marginTop: space.sm }];

  return (
    <Card style={{ gap: 14 }}>
      <Text accessibilityRole="header" style={groupLabel}>Who</Text>
      <Field
        label="Name of the deceased"
        value={name}
        onChangeText={setName}
        error={shown.name}
        maxLength={100}
        autoCapitalize="words"
        autoComplete="off"
        {...enter}
      />
      <Text accessibilityRole="header" style={nextGroup}>Where</Text>
      <Field
        label="Mosque name"
        value={mosqueName}
        onChangeText={setMosqueName}
        error={shown.mosqueName}
        maxLength={100}
        autoCapitalize="words"
        autoComplete="organization"
        textContentType="organizationName"
        {...enter}
      />
      <Field
        label="Address"
        value={address}
        onChangeText={setAddress}
        error={shown.address}
        maxLength={200}
        autoCapitalize="words"
        autoComplete="street-address"
        textContentType="fullStreetAddress"
        {...enter}
      />
      <Field
        label="Postcode"
        value={postcode}
        onChangeText={setPostcode}
        error={shown.postcode}
        maxLength={10}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="postal-code"
        textContentType="postalCode"
        {...enter}
      />
      <Text accessibilityRole="header" style={nextGroup}>When</Text>
      <DateTimeField label="Date and time (UK time)" value={startsAt} onChange={setStartsAt} error={shown.startsAt} />
      <Field
        label="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
        maxLength={300}
        placeholder="e.g. After Zuhr. Burial at …"
        multiline
        numberOfLines={3}
      />
      {error ? <Message tone="error">{error}</Message> : null}
      {postedId ? (
        <>
          <Message tone="success">Janazah posted.</Message>
          <Link
            href={`/janazah/${postedId}`}
            style={{ color: c.accentText, fontSize: 16, fontWeight: "600", paddingVertical: 12, alignSelf: "flex-start" }}
          >
            View janazah →
          </Link>
        </>
      ) : null}
      <Button title="Post janazah" onPress={submit} loading={posting} />
    </Card>
  );
}

function MyPosts({ uid }: { uid: string }) {
  const { janazahs, loading, error } = useJanazahs();
  const mine = janazahs.filter((j) => j.postedBy === uid);
  return (
    <>
      <SectionHeader title="Your upcoming posts" />
      {loading ? (
        <Loading />
      ) : error ? (
        <Message tone="error">{error}</Message>
      ) : mine.length === 0 ? (
        <Body muted>Nothing posted yet.</Body>
      ) : (
        mine.map((j) => <JanazahCard key={j.id} janazah={j} onPress={() => router.push(`/janazah/${j.id}`)} />)
      )}
    </>
  );
}
