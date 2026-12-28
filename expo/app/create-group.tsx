import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { Icon } from "@/components/app/Icon";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { ApiError } from "@/lib/api/client";
import type { NewCommunity } from "@/lib/api/contracts";
import { readable } from "@/lib/layout";
import { useCommunityCategories, useCreateCommunity } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";

// Facebook-style group creation: name, about, category and privacy in one short form.
export default function CreateGroupScreen() {
  const c = useThemeColors();
  const categories = useCommunityCategories();
  const create = useCreateCommunity();

  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [error, setError] = useState<string | null>(null);

  const canSubmit = name.trim().length >= 2 && !create.isPending;

  const submit = async () => {
    setError(null);
    const input: NewCommunity = {
      name: name.trim(),
      about: about.trim(),
      category,
      visibility,
    };
    try {
      const community = await create.mutateAsync(input);
      router.push(`/club/${community.id}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create the group. Try again.");
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={[readable, { padding: 20, paddingBottom: 48, gap: 24 }]} keyboardShouldPersistTaps="handled">
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-[24px] font-extrabold">
          Create a group
        </Text>
        <Text className="text-[15px] text-muted-foreground">Bring your campus people together around something you love.</Text>
      </View>

      <View className="gap-2">
        <Text className="text-[14px] font-semibold text-muted-foreground">Group name</Text>
        <Input placeholder="e.g. Robotics Club" value={name} onChangeText={setName} maxLength={160} />
      </View>

      <View className="gap-2">
        <Text className="text-[14px] font-semibold text-muted-foreground">Description</Text>
        <Input
          placeholder="What is this group about?"
          value={about}
          onChangeText={setAbout}
          multiline
          numberOfLines={4}
          className="min-h-[96px] py-3"
          style={{ textAlignVertical: "top" }}
        />
      </View>

      <View className="gap-2">
        <Text className="text-[14px] font-semibold text-muted-foreground">Category</Text>
        <View className="flex-row flex-wrap gap-stack">
          {(categories.data ?? []).map((cat) => {
            const on = category === cat.slug;
            return (
              <Pressable
                key={cat.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setCategory(on ? undefined : cat.slug)}
                className={`min-h-[40px] justify-center rounded-full px-inset ${on ? "bg-primary" : "bg-card"}`}
              >
                <Text className={`text-[14px] font-semibold ${on ? "text-primary-foreground" : "text-foreground"}`}>{cat.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-2">
        <Text className="text-[14px] font-semibold text-muted-foreground">Privacy</Text>
        {(
          [
            { value: "public", title: "Public", detail: "Anyone on campus can find this group and join.", icon: "users" as const },
            { value: "private", title: "Private", detail: "Only people you approve can see and join.", icon: "user" as const },
          ] as const
        ).map((option) => {
          const on = visibility === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => setVisibility(option.value)}
              className={`flex-row items-center gap-item rounded-card border p-inset ${on ? "border-primary bg-primary/10" : "border-border bg-card"}`}
              style={{ borderColor: on ? c.primary : undefined }}
            >
              <View className={`h-10 w-10 items-center justify-center rounded-full ${on ? "bg-primary" : "bg-secondary"}`}>
                <Icon name={option.icon} size={20} color={on ? c.primaryForeground : c.mutedForeground} />
              </View>
              <View className="flex-1">
                <Text className="text-[16px] font-bold">{option.title}</Text>
                <Text className="text-[13px] text-muted-foreground">{option.detail}</Text>
              </View>
              <View className={`h-5 w-5 items-center justify-center rounded-full border-2 ${on ? "border-primary" : "border-muted-foreground/40"}`}>
                {on ? <View className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text className="text-[13px] text-destructive">{error}</Text> : null}

      <Button onPress={submit} disabled={!canSubmit} className="rounded-full">
        {create.isPending ? "Creating…" : "Create group"}
      </Button>
    </ScrollView>
  );
}
