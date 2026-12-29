import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Share, View } from "react-native";

import { AnchoredMenu } from "@/components/native/AnchoredMenu";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import type { Post } from "@/lib/api/contracts";
import { imageFor } from "@/lib/data/images";
import { tick } from "@/lib/haptics";
import { useBlockUser, useMe, useReportPost, useToggleBookmark, useToggleLike } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";
import { compact, timeAgo } from "@/lib/time";

import { Avatar } from "./Avatar";
import { Highlight } from "./Highlight";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";

/** One post, the same in the feed, on a profile, in search and on its own screen. */
export function PostCard({ post, detail }: { post: Post; detail?: boolean }) {
  const like = useToggleLike();
  const bookmark = useToggleBookmark();
  const report = useReportPost();
  const block = useBlockUser();
  const toast = useToast();
  const c = useThemeColors();
  const [menu, setMenu] = useState(false);
  const mine = post.author.id === useMe().data?.id;
  const openAuthor = () => router.push(mine ? "/profile" : `/user/${post.author.id}`);
  const picture = post.image ? imageFor(post.image) : null;

  const body = (
    <View className="gap-item pt-inset">
      <View className="flex-row items-center gap-item px-inset">
        <Pressable accessibilityRole="link" accessibilityLabel={`Open ${post.author.name}'s profile`} onPress={openAuthor} className="min-h-[44px] flex-1 flex-row items-center gap-item active:opacity-60">
        <Avatar id={post.author.id} name={post.author.name} size={44} />
        <View className="flex-1">
          <View className="flex-row items-center gap-inline">
            <Text className="shrink text-[15px] font-bold" numberOfLines={1}>
              {post.author.name}
            </Text>
            {post.author.verified ? (
              <View accessibilityLabel="Verified" accessibilityRole="image">
                <Icon name="verified" size={16} color={c.primary} />
              </View>
            ) : null}
          </View>
          <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
            {`@${post.author.handle}  ${timeAgo(post.createdAt)}`}
          </Text>
        </View>
        </Pressable>
        {post.community ? <Highlight>{post.community}</Highlight> : null}
      </View>
      <Text className="px-inset text-[16px] leading-[24px]" selectable={detail}>
        {post.body}
      </Text>
      {picture ? (
        <Image
          source={picture.source}
          contentFit="cover"
          transition={200}
          accessibilityLabel={`Photo from ${post.author.name}`}
          style={{ width: "100%", aspectRatio: picture.ratio }}
        />
      ) : null}
    </View>
  );

  const share = async () => {
    try {
      await Share.share({ message: `${post.author.name} on TUM Connect: ${post.body}` });
    } catch {
      toast.show({ message: "Sharing isn't available on this device." });
    }
  };

  return (
    <View style={{ boxShadow: c.shadow }} className="mx-inset overflow-hidden rounded-card bg-card">
      {detail ? (
        body
      ) : (
        <Pressable accessibilityRole="link" accessibilityLabel={`Post by ${post.author.name}: ${post.body}`} onPress={() => router.push(`/post/${post.id}`)} className="active:opacity-80">
          {body}
        </Pressable>
      )}
      <View className="flex-row items-center px-[6px] py-inline">
        <IconButton
          icon="heart"
          filled
          tone="like"
          pop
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
          icon="comment"
          label="Comments"
          count={compact(post.comments)}
          className="px-[10px]"
          onPress={detail ? undefined : () => router.push(`/post/${post.id}`)}
        />
        <IconButton icon="share" label="Share" className="px-[10px]" onPress={share} />
        <View className="flex-1" />
        <IconButton
          icon="bookmark"
          filled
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
            <IconButton icon="more" label="More" onPress={() => setMenu(true)} />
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

/** The space between two post cards. */
export function PostSeparator() {
  return <View className="h-item" />;
}
