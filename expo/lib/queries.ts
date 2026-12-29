import { type InfiniteData, type QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { CampusEvent, Community, CommunityCategory, Conversation, FeedType, Message, NewCommunity, NewPost, Page, Post, ProfileUpdate, User } from "@/lib/api/contracts";

import { data } from "./data";

// Every read and write a screen makes. Screens import hooks from here and never touch the data layer directly.

export const keys = {
  me: ["me"] as const,
  feed: (type: FeedType) => ["feed", type] as const,
  post: (id: string) => ["post", id] as const,
  postsBy: (id: string) => ["posts-by", id] as const,
  bookmarks: ["bookmarks"] as const,
  comments: (id: string) => ["comments", id] as const,
  conversations: ["conversations"] as const,
  messages: (id: string) => ["messages", id] as const,
  notifications: ["notifications"] as const,
  communities: ["communities"] as const,
  events: ["events"] as const,
  search: (q: string) => ["search", q] as const,
  stories: ["stories"] as const,
  trending: ["trending"] as const,
  suggested: ["suggested"] as const,
  communityPosts: (name: string) => ["community-posts", name] as const,
  communityCategories: ["community-categories"] as const,
  user: (id: string) => ["user", id] as const,
  people: (id: string, list: "followers" | "following") => ["people", id, list] as const,
};

export const useMe = () => useQuery({ queryKey: keys.me, queryFn: () => data.me(), staleTime: Infinity });

export const useFeed = (type: FeedType) =>
  useInfiniteQuery({
    queryKey: keys.feed(type),
    queryFn: ({ pageParam, signal }) => data.feed(type, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });

export const usePost = (id: string) => useQuery({ queryKey: keys.post(id), queryFn: () => data.post(id) });
export const usePostsBy = (userId: string | undefined) =>
  useQuery({ queryKey: keys.postsBy(userId ?? ""), queryFn: () => data.postsBy(userId ?? ""), enabled: !!userId });
export const useUser = (id: string) => useQuery({ queryKey: keys.user(id), queryFn: () => data.user(id) });
export const usePeople = (id: string, list: "followers" | "following") => useQuery({ queryKey: keys.people(id, list), queryFn: () => data.people(id, list) });
export const useBookmarks = () => useQuery({ queryKey: keys.bookmarks, queryFn: () => data.bookmarks() });
export const useComments = (postId: string) => useQuery({ queryKey: keys.comments(postId), queryFn: () => data.comments(postId) });
export const useConversations = () => useQuery({ queryKey: keys.conversations, queryFn: () => data.conversations() });
export const useMessages = (id: string) => useQuery({ queryKey: keys.messages(id), queryFn: () => data.messages(id) });
export const useNotifications = () => useQuery({ queryKey: keys.notifications, queryFn: () => data.notifications() });
export const useCommunities = () => useQuery({ queryKey: keys.communities, queryFn: () => data.communities() });
export const useEvents = () => useQuery({ queryKey: keys.events, queryFn: () => data.events() });
export const useSearch = (query: string) =>
  useQuery({ queryKey: keys.search(query), queryFn: ({ signal }) => data.search(query, signal), enabled: query.trim().length > 1 });

export const useStories = () => useQuery({ queryKey: keys.stories, queryFn: () => data.stories() });
export const useTrending = () => useQuery({ queryKey: keys.trending, queryFn: () => data.trending(), staleTime: 5 * 60_000 });
export const useSuggested = () => useQuery({ queryKey: keys.suggested, queryFn: () => data.suggestedPeople() });
export const useCommunityPosts = (name: string | undefined) =>
  useQuery({ queryKey: keys.communityPosts(name ?? ""), queryFn: () => data.communityPosts(name ?? ""), enabled: !!name });
export const useCommunityCategories = () => useQuery({ queryKey: keys.communityCategories, queryFn: () => data.communityCategories(), staleTime: Infinity });

export function useCreateCommunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewCommunity) => data.createCommunity(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.communities }),
  });
}

export function useToggleFollow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (user: User) => data.setFollowing(user.id, !user.isFollowing),
    // The button flips at once everywhere this person is listed; the server's answer follows.
    onMutate: (user) => {
      const flip = (x: User) => (x.id === user.id ? { ...x, isFollowing: !user.isFollowing, followers: x.followers + (user.isFollowing ? -1 : 1) } : x);
      qc.setQueryData<User[]>(keys.suggested, (old) => old?.map(flip));
      qc.setQueriesData<User[]>({ queryKey: ["people"] }, (old) => old?.map(flip));
      qc.setQueryData<User>(keys.user(user.id), (old) => (old ? flip(old) : old));
    },
    onSettled: (_d, _e, user) => {
      qc.invalidateQueries({ queryKey: keys.suggested });
      qc.invalidateQueries({ queryKey: keys.user(user.id) });
      qc.invalidateQueries({ queryKey: ["people"] });
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["search"] });
    },
  });
}

export function useUpdateMe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (update: ProfileUpdate) => data.updateMe(update),
    onSuccess: (me) => {
      qc.setQueryData(keys.me, me);
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["posts-by"] });
    },
  });
}

/** Applies one change to a post wherever it is cached: both feeds, its own screen, profile and saved lists. */
function patchPost(qc: QueryClient, id: string, change: (post: Post) => Post) {
  const one = (post: Post) => (post.id === id ? change(post) : post);
  qc.setQueriesData<InfiniteData<Page<Post>>>({ queryKey: ["feed"] }, (old) =>
    old ? { ...old, pages: old.pages.map((page) => ({ ...page, items: page.items.map(one) })) } : old,
  );
  qc.setQueryData<Post>(keys.post(id), (old) => (old ? change(old) : old));
  qc.setQueriesData<Post[]>({ queryKey: ["posts-by"] }, (old) => old?.map(one));
  qc.setQueryData<Post[]>(keys.bookmarks, (old) => old?.map(one));
  qc.setQueriesData<Post[]>({ queryKey: ["community-posts"] }, (old) => old?.map(one));
}

export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (post: Post) => data.setLiked(post.id, !post.liked),
    onMutate: (post) => {
      const liked = !post.liked;
      patchPost(qc, post.id, (x) => ({ ...x, liked, likes: x.likes + (liked ? 1 : -1) }));
    },
    // The like did not reach the server: put the heart back as it was.
    onError: (_e, post) => patchPost(qc, post.id, (x) => ({ ...x, liked: post.liked, likes: post.likes })),
  });
}

export function useToggleBookmark() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (post: Post) => data.setBookmarked(post.id, !post.bookmarked),
    onMutate: (post) => patchPost(qc, post.id, (x) => ({ ...x, bookmarked: !post.bookmarked })),
    onError: (_e, post) => patchPost(qc, post.id, (x) => ({ ...x, bookmarked: post.bookmarked })),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.bookmarks }),
  });
}

export function useCreatePost(onProgress: (share: number) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (post: NewPost) => data.createPost(post, onProgress),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["posts-by"] });
    },
  });
}

export function useReportPost() {
  return useMutation({ mutationFn: ({ id, reason }: { id: string; reason: string }) => data.reportPost(id, reason) });
}

export function useBlockUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => data.blockUser(userId),
    // Their posts leave the screen at once, before the server answers.
    onMutate: (userId) => {
      qc.setQueriesData<InfiniteData<Page<Post>>>({ queryKey: ["feed"] }, (old) =>
        old ? { ...old, pages: old.pages.map((page) => ({ ...page, items: page.items.filter((x) => x.author.id !== userId) })) } : old,
      );
    },
    onSettled: () => qc.invalidateQueries(),
  });
}

export function useAddComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => data.addComment(postId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.comments(postId) });
      patchPost(qc, postId, (x) => ({ ...x, comments: x.comments + 1 }));
    },
  });
}

export function useSendMessage(conversationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ body, image }: { body: string; image: string | null }) => data.sendMessage(conversationId, body, image),
    onMutate: ({ body, image }) => {
      const pending: Message = { id: `pending-${Date.now()}`, conversationId, authorId: qc.getQueryData<User>(keys.me)?.id ?? "me", body, image, createdAt: Date.now(), seen: false };
      qc.setQueryData<Message[]>(keys.messages(conversationId), (old) => [...(old ?? []), pending]);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: keys.messages(conversationId) });
      qc.invalidateQueries({ queryKey: keys.conversations });
    },
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => data.markRead(id),
    onMutate: (id) => qc.setQueryData<Conversation[]>(keys.conversations, (old) => old?.map((c) => (c.id === id ? { ...c, unread: 0 } : c))),
  });
}

export function useMarkNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => data.markNotificationsRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.notifications }),
  });
}

export function useToggleJoin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: Community) => data.setJoined(c.id, !c.joined),
    onMutate: (c) =>
      qc.setQueryData<Community[]>(keys.communities, (old) =>
        old?.map((x) => (x.id === c.id ? { ...x, joined: !c.joined, members: x.members + (c.joined ? -1 : 1) } : x)),
      ),
    onError: () => qc.invalidateQueries({ queryKey: keys.communities }),
  });
}

export function useToggleAttending() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (e: CampusEvent) => data.setAttending(e.id, !e.attending),
    onMutate: (e) =>
      qc.setQueryData<CampusEvent[]>(keys.events, (old) =>
        old?.map((x) => (x.id === e.id ? { ...x, attending: !e.attending, going: x.going + (e.attending ? -1 : 1) } : x)),
      ),
    onError: () => qc.invalidateQueries({ queryKey: keys.events }),
  });
}
