import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/components/app/IconButton";
import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { NewPostSchema } from "@/lib/api/contracts";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { canPickPhoto, pickPhoto } from "@/lib/pick-photo";
import { useCommunities, useCreatePost } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";

export default function ComposeScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [body, setBody] = useState("");
  const [community, setCommunity] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const create = useCreatePost(setProgress);
  const joined = useCommunities().data?.filter((x) => x.joined) ?? [];
  const audiences: (string | null)[] = [null, ...joined.map((x) => x.name)];

  const submit = () => {
    const parsed = NewPostSchema.safeParse({ body, community, image });
    if (!parsed.success) {
      setProblem(parsed.error.issues[0]?.message ?? "Check your post");
      return;
    }
    setProblem(null);
    setProgress(0);
    create.mutate(parsed.data, {
      onSuccess: () => {
        success();
        router.back();
        toast.show({ message: "Pinned to the top of the feed" });
      },
      onError: () => setProblem("Couldn't send your post. Your words are still here, try again."),
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0} className="bg-background">
      <HeaderActions actions={[{ icon: "xmark", label: "Close", onPress: () => router.back() }]} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { padding: 20, gap: 16 }]}>
        <TextInput
          autoFocus
          multiline
          value={body}
          onChangeText={(text) => {
            setBody(text);
            if (problem) setProblem(null);
          }}
          placeholder="What's happening on campus?"
          placeholderTextColor={c.mutedForeground}
          accessibilityLabel="Your post"
          editable={!create.isPending}
          style={{ minHeight: 120, textAlignVertical: "top" }}
          className="text-[22px] leading-[30px] text-foreground outline-none"
        />
        {image ? (
          <View>
            <Image source={{ uri: image }} contentFit="cover" style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: 22 }} accessibilityLabel="Photo for your post" />
            <View className="absolute right-stack top-stack rounded-full bg-background">
              <IconButton icon="xmark" label="Remove photo" onPress={() => setImage(null)} />
            </View>
          </View>
        ) : null}
        <View className="gap-stack">
          <Text className="text-[13px] text-muted-foreground">Post to</Text>
          <View className="flex-row flex-wrap gap-stack">
            {audiences.map((name) => {
              const on = community === name;
              return (
                <Pressable
                  key={name ?? "everyone"}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => setCommunity(name)}
                  className={`min-h-[44px] justify-center rounded-control px-inset active:opacity-70 ${on ? "bg-primary" : "bg-secondary"}`}
                >
                  <Text className={`text-[15px] font-semibold ${on ? "text-primary-foreground" : "text-foreground"}`}>{name ?? "Everyone"}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
      </ScrollView>
      <View style={{ paddingBottom: Math.max(insets.bottom, 12) }} className="gap-stack border-t-hairline border-border px-margin pt-item">
        {create.isPending ? (
          <View accessibilityRole="progressbar" accessibilityLabel="Sending your post" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }} className="h-1 overflow-hidden rounded-full bg-secondary">
            <View style={{ width: `${Math.max(6, progress * 100)}%` }} className="h-1 rounded-full bg-primary" />
          </View>
        ) : null}
        <View className="flex-row items-center gap-item">
          <IconButton
            icon="photo"
            label={canPickPhoto ? "Add a photo" : "Photos need the newest version of the app"}
            disabled={!canPickPhoto || create.isPending}
            onPress={async () => {
              try {
                const uri = await pickPhoto();
                if (uri) setImage(uri);
              } catch {
                setProblem("Couldn't open your photos. Allow photo access in Settings and try again.");
              }
            }}
          />
          <Button className="flex-1" disabled={create.isPending} onPress={submit}>
            {create.isPending ? "Posting" : "Post"}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
