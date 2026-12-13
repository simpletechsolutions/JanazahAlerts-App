import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { FirebaseError } from "firebase/app";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button, Card, Field, Loading, Logo, Message, Screen, Segmented, Title } from "@/components/ui";
import { auth } from "@/lib/firebase";
import { homeRouteFor, useSession } from "@/lib/session";
import { font, space, useColors } from "@/lib/theme";

const MODES = [
  { key: "signIn", label: "Sign in" },
  { key: "create", label: "Create account" },
] as const;

const ERRORS: Record<string, string> = {
  "auth/invalid-credential": "Email or password is wrong.",
  "auth/wrong-password": "Email or password is wrong.",
  "auth/user-not-found": "Email or password is wrong.",
  "auth/email-already-in-use": "There's already an account with that email. Sign in instead.",
  "auth/weak-password": "That password is too weak. Use at least 6 characters.",
  "auth/invalid-email": "That doesn't look like an email address.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes, then try again.",
  "auth/network-request-failed": "Couldn't connect. Check your internet connection and try again.",
};

// Public on purpose: the hackathon judges sign in with it (an admin, so it can also post).
const JUDGE = { email: "judge@janazahalerts.test", password: "JudgeDemo2026" };

const errorCode = (e: unknown) => (e instanceof FirebaseError ? e.code : "");
const friendly = (e: unknown) => ERRORS[errorCode(e)] ?? "Something went wrong. Please try again.";

export default function SignInScreen() {
  const c = useColors();
  const { user, isAdmin, mosque, authLoading } = useSession();
  const [mode, setMode] = useState<(typeof MODES)[number]["key"]>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const creating = mode === "create";

  // Redirect from here, not after the await: the session still has to load the mosque and admin status.
  useEffect(() => {
    if (user && !authLoading) router.replace(homeRouteFor({ isAdmin, mosque }));
  }, [user, authLoading, isAdmin, mosque]);

  if (authLoading || user) {
    return (
      <Screen>
        <Loading />
      </Screen>
    );
  }

  const fail = (text: string) => setMessage({ tone: "error", text });

  const submit = async () => {
    if (busy) return;
    setMessage(null);
    if (!email.trim() || !password) return fail("Enter your email and password.");
    if (creating && password.length < 6) return fail("Use a password of at least 6 characters.");
    if (creating && password !== confirm) return fail("The passwords don't match.");
    setBusy(true);
    try {
      const run = creating ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
      await run(auth, email.trim(), password);
    } catch (e) {
      fail(friendly(e));
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    setMessage(null);
    if (!email.trim()) return fail("Enter your email first, then tap Forgot password.");
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (e) {
      // An unknown email gets the same reply as a known one, so this can't be used to find accounts.
      if (errorCode(e) !== "auth/user-not-found") return fail(friendly(e));
    }
    setMessage({ tone: "success", text: "If that email has an account, a reset link is on its way." });
  };

  const passwordProps = {
    secureTextEntry: !showPassword,
    autoCapitalize: "none",
    autoCorrect: false,
    autoComplete: creating ? "new-password" : "current-password",
    textContentType: creating ? "newPassword" : "password",
    onSubmitEditing: submit,
  } as const;

  return (
    <Screen>
      <View style={{ alignItems: "center", gap: space.sm, paddingVertical: space.sm }}>
        <Logo size={64} />
        <Title>Mosque sign in</Title>
        <Text style={[font.body, { color: c.textSecondary, textAlign: "center" }]}>
          For mosques posting janazahs. You don&apos;t need an account to see janazahs.
        </Text>
      </View>

      <Segmented
        options={MODES}
        value={mode}
        onChange={(key) => {
          setMode(key);
          setConfirm("");
          setMessage(null);
        }}
      />

      {creating ? null : (
        <Card style={{ gap: space.sm }}>
          <Text style={[font.bodyStrong, { color: c.text }]}>Judging the hackathon?</Text>
          <Text selectable style={[font.small, { color: c.textSecondary }]}>
            Sign in as the demo admin: {JUDGE.email} / {JUDGE.password}. It can approve mosques and post janazahs.
          </Text>
          <Button
            title="Fill in the judge login"
            variant="secondary"
            onPress={() => {
              setEmail(JUDGE.email);
              setPassword(JUDGE.password);
              setMessage(null);
            }}
          />
        </Card>
      )}

      <Card style={{ gap: 12 }}>
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          onSubmitEditing={submit}
        />
        <Field label="Password" value={password} onChangeText={setPassword} {...passwordProps} />
        {creating ? <Field label="Confirm password" value={confirm} onChangeText={setConfirm} {...passwordProps} /> : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => setShowPassword(!showPassword)}
          style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 8, minHeight: 44 }}
        >
          <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={c.accentText} />
          <Text style={{ color: c.accentText, fontSize: 14, fontWeight: "600" }}>{showPassword ? "Hide password" : "Show password"}</Text>
        </Pressable>

        {message ? <Message tone={message.tone}>{message.text}</Message> : null}
        <Button title={creating ? "Create account" : "Sign in"} onPress={submit} loading={busy} />

        {creating ? null : <Button title="Forgot password?" variant="ghost" onPress={resetPassword} />}
      </Card>
    </Screen>
  );
}
