import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { ProfileUpdateSchema } from "@/lib/api/contracts";
import { readable } from "@/lib/layout";
import { useMe, useUpdateMe } from "@/lib/queries";

export default function EditProfileScreen() {
  const me = useMe();
  const update = useUpdateMe();
  const [form, setForm] = useState({ name: "", course: "", bio: "" });
  const [problem, setProblem] = useState<string | null>(null);
  const loaded = me.data;

  useEffect(() => {
    if (loaded) setForm({ name: loaded.name, course: loaded.course, bio: loaded.bio });
  }, [loaded]);

  const save = () => {
    const parsed = ProfileUpdateSchema.safeParse(form);
    if (!parsed.success) return setProblem(parsed.error.issues[0]?.message ?? "Check your details");
    setProblem(null);
    update.mutate(parsed.data, { onSuccess: () => router.back(), onError: () => setProblem("Couldn't save your profile. Try again.") });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { padding: 16, gap: 16 }]}>
        {(["name", "course", "bio"] as const).map((field) => (
          <View key={field} className="gap-stack">
            <Text className="text-[13px] font-semibold text-muted-foreground">{field === "name" ? "Name" : field === "course" ? "Course" : "Bio"}</Text>
            <Input value={form[field]} onChangeText={(text) => setForm((f) => ({ ...f, [field]: text }))} accessibilityLabel={field} multiline={field === "bio"} className="bg-card" />
          </View>
        ))}
        {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
        <Button className="rounded-full" disabled={update.isPending} onPress={save}>
          {update.isPending ? "Saving" : "Save"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
