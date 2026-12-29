import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { IconButton } from "@/components/app/IconButton";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { NewPostSchema } from "@/lib/api/contracts";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { canPickPhoto, canTakePhoto, pickPhoto, takePhoto } from "@/lib/pick-photo";
import { useCommunities, useCreatePost, useMe } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { fonts, useThemeColors } from "@/lib/theme";

export default function CreateScreen() {
  const c = useThemeColors();
  const pad = useTabInsets();
  const toast = useToast();
  const me = useMe();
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
        setBody("");
        setImage(null);
        setCommunity(null);
        router.navigate("/");
        toast.show({ message: "Posted. It's at the top of your feed." });
      },
      onError: () => setProblem("Couldn't send your post. Your words are still here, try again."),
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, pad, { paddingHorizontal: 16, gap: 16 }]}>
        <View className="pt-stack">
          <Display>New post</Display>
        </View>
        <View style={{ boxShadow: c.shadow }} className="gap-item rounded-card bg-card p-inset">
          <View className="flex-row items-center gap-item">
            <Avatar id="me" name={me.data?.name ?? " "} />
            <Text className="flex-1 text-[15px] font-bold">{me.data?.name ?? ""}</Text>
          </View>
          <TextInput
            multiline
            value={body}
            onChangeText={(text) => {
              setBody(text);
              if (problem) setProblem(null);
            }}
            placeholder="What's happening on campus? Add #hashtags"
            placeholderTextColor={c.mutedForeground}
            accessibilityLabel="Your post"
            editable={!create.isPending}
            style={{ minHeight: 120, textAlignVertical: "top", fontFamily: fonts.medium }}
            className="text-[18px] leading-[26px] text-foreground outline-none"
          />
          {image ? (
            <View>
              <Image source={{ uri: image }} contentFit="cover" style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: 16 }} accessibilityLabel="Photo for your post" />
              <View className="absolute right-stack top-stack rounded-full bg-card">
                <IconButton icon="close" label="Remove photo" onPress={() => setImage(null)} />
              </View>
            </View>
          ) : null}
          <View className="flex-row items-center">
            <IconButton
              icon="image"
              label={canPickPhoto ? "Add a photo" : "Photos need the newest version of the app"}
              active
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
            {canTakePhoto ? (
              <IconButton
                icon="camera"
                label="Take a photo"
                active
                disabled={create.isPending}
                onPress={async () => {
                  try {
                    const uri = await takePhoto();
                    if (uri) setImage(uri);
                  } catch {
                    setProblem("Couldn't open the camera. Allow camera access in Settings and try again.");
                  }
                }}
              />
            ) : null}
            <View className="flex-1" />
            <Text className="text-[13px] text-muted-foreground">{`${body.length}/600`}</Text>
          </View>
        </View>
        <View className="gap-stack">
          <Text className="text-[13px] font-semibold text-muted-foreground">Who sees this</Text>
          <View className="flex-row flex-wrap gap-stack">
            {audiences.map((name) => {
              const on = community === name;
              return (
                <Pressable
                  key={name ?? "everyone"}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => setCommunity(name)}
                  className={`min-h-[44px] justify-center rounded-full px-inset active:opacity-70 ${on ? "bg-primary" : "bg-card"}`}
                >
                  <Text className={`text-[15px] font-semibold ${on ? "text-primary-foreground" : "text-foreground"}`}>{name ?? "Everyone"}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
        {create.isPending ? (
          <View accessibilityRole="progressbar" accessibilityLabel="Sending your post" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }} className="h-1 overflow-hidden rounded-full bg-secondary">
            <View style={{ width: `${Math.max(6, progress * 100)}%` }} className="h-1 rounded-full bg-primary" />
          </View>
        ) : null}
        <Button className="rounded-full" disabled={create.isPending} onPress={submit}>
          {create.isPending ? "Posting" : "Post"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
