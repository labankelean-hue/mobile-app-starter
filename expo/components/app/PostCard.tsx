import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { AnchoredMenu } from "@/components/native/AnchoredMenu";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import type { Post } from "@/lib/api/contracts";
import { imageFor } from "@/lib/data/images";
import { tick } from "@/lib/haptics";
import { useBlockUser, useReportPost, useToggleBookmark, useToggleLike } from "@/lib/queries";
import { compact, timeAgo } from "@/lib/time";

import { Avatar } from "./Avatar";
import { Highlight } from "./Highlight";
import { IconButton } from "./IconButton";

/** One post, the same in the feed, on a profile, in search and on its own screen. */
export function PostCard({ post, detail }: { post: Post; detail?: boolean }) {
  const like = useToggleLike();
  const bookmark = useToggleBookmark();
  const report = useReportPost();
  const block = useBlockUser();
  const toast = useToast();
  const [menu, setMenu] = useState(false);
  const mine = post.author.id === "me";
  const picture = post.image ? imageFor(post.image) : null;

  const body = (
    <View className="gap-item px-margin pt-inset">
      <View className="flex-row items-center gap-item">
        <Avatar id={post.author.id} name={post.author.name} />
        <View className="flex-1">
          <Text className="text-[15px] font-semibold" numberOfLines={1}>
            {post.author.name}
          </Text>
          <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
            {`@${post.author.handle}  ${timeAgo(post.createdAt)}`}
          </Text>
        </View>
        {post.community ? <Highlight>{post.community}</Highlight> : null}
      </View>
      <Text className="text-[17px] leading-[24px]" selectable={detail}>
        {post.body}
      </Text>
      {picture ? (
        <Image
          source={picture.source}
          contentFit="cover"
          transition={200}
          accessibilityLabel={`Photo from ${post.author.name}`}
          style={{ width: "100%", aspectRatio: picture.ratio, borderRadius: 22 }}
          className="border-hairline border-foreground/10"
        />
      ) : null}
    </View>
  );

  return (
    <View>
      {detail ? (
        body
      ) : (
        <Pressable accessibilityRole="link" accessibilityLabel={`Post by ${post.author.name}: ${post.body}`} onPress={() => router.push(`/post/${post.id}`)} className="active:opacity-80">
          {body}
        </Pressable>
      )}
      <View className="flex-row items-center px-[10px] pb-stack pt-inline">
        <IconButton
          icon={post.liked ? "heart.fill" : "heart"}
          label={post.liked ? "Unlike" : "Like"}
          count={compact(post.likes)}
          active={post.liked}
          className="px-[10px]"
          onPress={() => {
            tick();
            like.mutate(post);
          }}
        />
        <IconButton
          icon="bubble"
          label="Comments"
          count={compact(post.comments)}
          className="px-[10px]"
          onPress={detail ? undefined : () => router.push(`/post/${post.id}`)}
        />
        <View className="flex-1" />
        <IconButton
          icon={post.bookmarked ? "bookmark.fill" : "bookmark"}
          label={post.bookmarked ? "Remove from saved" : "Save"}
          active={post.bookmarked}
          onPress={() => {
            tick();
            bookmark.mutate(post);
            toast.show({ message: post.bookmarked ? "Removed from saved" : "Saved to your profile" });
          }}
        />
        {mine ? null : (
          <View>
            <IconButton icon="ellipsis" label="More" onPress={() => setMenu(true)} />
            <AnchoredMenu
              open={menu}
              onClose={() => setMenu(false)}
              items={[
                {
                  label: "Report post",
                  icon: "flag",
                  onPress: () => {
                    report.mutate({ id: post.id, reason: "inappropriate" });
                    toast.show({ message: "Report sent. Thank you for flagging it." });
                  },
                },
                {
                  label: `Block ${post.author.name.split(" ")[0]}`,
                  icon: "xmark.circle",
                  destructive: true,
                  onPress: () => {
                    block.mutate(post.author.id);
                    toast.show({ message: `Blocked ${post.author.name}. Their posts are hidden.` });
                    if (detail) router.back();
                  },
                },
              ]}
            />
          </View>
        )}
      </View>
    </View>
  );
}

export function PostSeparator() {
  return <View className="ml-margin h-hairline bg-border" />;
}
