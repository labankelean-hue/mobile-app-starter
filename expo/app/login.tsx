import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { signIn, signUp } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { setSession } from "@/lib/session";

// Sign-in and sign-up on one screen. On success the session flips and the root layout routes home.
export default function LoginScreen() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const insets = useSafeAreaInsets();

  const submit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (mode === "signup" && password !== passwordConfirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") {
        await signIn(email, password);
      } else {
        await signUp({ email, password, passwordConfirm, displayName: name });
      }
      setSession("signed-in");
    } catch (e) {
      setError(e instanceof ApiError && e.status && e.status < 500 ? (mode === "login" ? "That email and password don't match an account." : "Couldn't create the account. Check your details and try again.") : "Couldn't reach TUM Connect. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
          <View className="w-full max-w-[420px] self-center gap-6">
            <View className="items-center gap-1">
              <Text className="text-[34px] font-extrabold text-primary">TUM Connect</Text>
              <Text className="text-[15px] text-muted-foreground">
                {mode === "login" ? "Welcome back. Sign in to continue." : "Create your campus account."}
              </Text>
            </View>

            <View className="gap-3 rounded-card bg-card p-inset">
              {mode === "signup" ? (
                <Input placeholder="Full name" value={name} onChangeText={setName} autoCapitalize="words" />
              ) : null}
              <Input
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
              />
              <Input
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />
              {mode === "signup" ? (
                <Input
                  placeholder="Confirm password"
                  value={passwordConfirm}
                  onChangeText={setPasswordConfirm}
                  secureTextEntry
                  autoCapitalize="none"
                />
              ) : null}

              {error ? <Text className="text-[13px] text-destructive">{error}</Text> : null}

              <Button onPress={submit} disabled={busy}>
                {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
              </Button>
            </View>

            <Pressable accessibilityRole="button" onPress={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); }} className="min-h-[44px] items-center justify-center active:opacity-60">
              <Text className="text-[14px] text-primary">
                {mode === "login" ? "New to TUM Connect? Create an account" : "Already have an account? Log in"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
  );
}
