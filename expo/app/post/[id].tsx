import { useLocalSearchParams } from "expo-router";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { ComposerBar } from "@/components/app/ComposerBar";
import { PostCard } from "@/components/app/PostCard";
import { LoadError, PostSkeletons, RowSkeletons } from "@/components/app/States";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useAddComment, useComments, usePost } from "@/lib/queries";
import { timeAgo } from "@/lib/time";

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = usePost(id);
  const comments = useComments(id);
  const add = useAddComment(id);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 96 : 0} className="bg-background">
      <FlatList
        data={comments.data ?? []}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingBottom: 20 }]}
        ListHeaderComponent={
          post.data ? (
            <View>
              <PostCard post={post.data} detail />
              <View className="h-hairline bg-border" />
            </View>
          ) : post.isError ? (
            <LoadError what="this post" onRetry={() => post.refetch()} />
          ) : (
            <PostSkeletons count={1} />
          )
        }
        ListEmptyComponent={
          comments.isPending ? (
            <RowSkeletons count={2} />
          ) : comments.isError ? (
            <LoadError what="the comments" onRetry={() => comments.refetch()} />
          ) : (
            <Text className="px-margin pt-group text-[17px] text-muted-foreground">No comments yet. Say something first.</Text>
          )
        }
        renderItem={({ item }) => (
          <View className="flex-row gap-item px-margin pt-inset">
            <Avatar id={item.author.id} name={item.author.name} size={32} />
            <View className="flex-1 gap-inline">
              <Text className="text-[15px] font-semibold">
                {item.author.name}
                <Text className="text-[13px] font-normal text-muted-foreground">{`  ${timeAgo(item.createdAt)}`}</Text>
              </Text>
              <Text className="text-[17px] leading-[24px]">{item.body}</Text>
            </View>
          </View>
        )}
      />
      <ComposerBar placeholder="Add a comment" onSend={(text) => add.mutate(text)} />
    </KeyboardAvoidingView>
  );
}
