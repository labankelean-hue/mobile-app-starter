import "@/lib/api/auth";
import { request } from "@/lib/api/client";
import type {
  CampusEvent,
  Comment,
  Community,
  CommunityCategory,
  Conversation,
  FeedType,
  Message,
  NewPost,
  Notification,
  Page,
  Post,
  ProfileUpdate,
  Story,
  User,
} from "@/lib/api/contracts";
import type { DataSource } from "./source";

// The Django API answers every read/write the screens need. Response envelopes are { data: ... }.

async function get<T>(path: string, query?: Record<string, string | number | undefined | null>, signal?: AbortSignal): Promise<T> {
  const res = await request<{ data: T }>(path, { query, signal });
  return res.data;
}

async function send<T>(method: "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown): Promise<T> {
  const res = await request<{ data: T }>(path, { method, body });
  return res.data;
}

// ---- response mapping: backend snake_case -> frontend contract camelCase ----

type RawUser = {
  id: string;
  name: string;
  handle: string;
  course: string;
  bio: string;
  followers: number;
  following: number;
  isFollowing?: boolean;
  is_following?: boolean;
  verified: boolean;
};

const mapUser = (u: RawUser): User => ({
  id: u.id,
  name: u.name,
  handle: u.handle,
  course: u.course,
  bio: u.bio,
  followers: u.followers,
  following: u.following,
  isFollowing: u.isFollowing ?? u.is_following ?? false,
  verified: u.verified,
});

type RawPost = {
  id: string;
  author: RawUser;
  community: string | null;
  body: string;
  image: string | null;
  createdAt: number;
  likes: number;
  liked: boolean;
  bookmarked: boolean;
  comments: number;
};

const mapPost = (p: RawPost): Post => ({
  id: p.id,
  author: mapUser(p.author),
  community: p.community,
  body: p.body,
  image: p.image,
  createdAt: p.createdAt,
  likes: p.likes,
  liked: p.liked,
  bookmarked: p.bookmarked,
  comments: p.comments,
});

type RawComment = {
  id: string;
  post_id: string;
  author: RawUser;
  body: string;
  created_at: number;
};

const mapComment = (c: RawComment): Comment => ({
  id: c.id,
  postId: c.post_id,
  author: mapUser(c.author),
  body: c.body,
  createdAt: c.created_at,
});

type RawConversation = {
  id: string;
  title: string;
  is_group: boolean;
  isGroup?: boolean;
  members: RawUser[];
  last_message: string;
  lastMessage?: string;
  last_at: number;
  lastAt?: number;
  unread: number;
  online: boolean;
};

const mapConversation = (c: RawConversation): Conversation => ({
  id: c.id,
  title: c.title,
  isGroup: c.isGroup ?? c.is_group,
  members: c.members.map(mapUser),
  lastMessage: c.lastMessage ?? c.last_message,
  lastAt: c.lastAt ?? c.last_at,
  unread: c.unread,
  online: c.online,
});

type RawMessage = {
  id: string;
  conversation_id: string;
  conversationId?: string;
  author_id: string;
  authorId?: string;
  body: string;
  image: string | null;
  created_at: number;
  createdAt?: number;
  seen: boolean;
};

const mapMessage = (m: RawMessage): Message => ({
  id: m.id,
  conversationId: m.conversationId ?? m.conversation_id,
  authorId: m.authorId ?? m.author_id,
  body: m.body,
  image: m.image,
  createdAt: m.createdAt ?? m.created_at,
  seen: m.seen,
});

type RawNotification = {
  id: string;
  kind: Notification["kind"];
  actor: RawUser | null;
  text: string;
  created_at: number;
  createdAt?: number;
  read: boolean;
  post_id: string | null;
  postId?: string | null;
};

const mapNotification = (n: RawNotification): Notification => ({
  id: n.id,
  kind: n.kind,
  actor: n.actor ? mapUser(n.actor) : mapUser({ id: "", name: "TUM Connect", handle: "", course: "", bio: "", followers: 0, following: 0, verified: false }),
  text: n.text,
  createdAt: n.createdAt ?? n.created_at,
  read: n.read,
  postId: n.postId ?? n.post_id,
});

type RawCommunity = {
  id: string;
  name: string;
  about: string;
  members: number;
  joined: boolean;
};

const mapCommunity = (c: RawCommunity): Community => ({
  id: c.id,
  name: c.name,
  about: c.about,
  members: c.members,
  joined: c.joined,
});

type RawEvent = {
  id: string;
  title: string;
  place: string;
  starts_at: number;
  startsAt?: number;
  going: number;
  attending: boolean;
  live: boolean;
  organizer: string;
  image: string | null;
};

const mapEvent = (e: RawEvent): CampusEvent => ({
  id: e.id,
  title: e.title,
  place: e.place,
  startsAt: e.startsAt ?? e.starts_at,
  going: e.going,
  attending: e.attending,
  live: e.live,
  organizer: e.organizer,
  image: e.image,
});

const API = "/api/v1";

export const apiSource: DataSource = {
  async me() {
    return mapUser(await get<RawUser>(`${API}/me/`));
  },

  async updateMe(update: ProfileUpdate) {
    return mapUser(await send<RawUser>("PATCH", `${API}/me/`, update));
  },

  async stories() {
    const items = await get<Story[]>(`${API}/stories/`);
    return items;
  },

  async trending() {
    return get<string[]>(`${API}/trending/`);
  },

  async suggestedPeople() {
    const users = await get<RawUser[]>(`${API}/people/suggested/`);
    return users.map(mapUser);
  },

  async setFollowing(userId: string, following: boolean) {
    await request(`${API}/users/${userId}/follow/`, { method: following ? "POST" : "DELETE" });
  },

  async user(id: string) {
    return mapUser(await get<RawUser>(`${API}/profiles/${id}/`));
  },

  async people(userId: string, list: "followers" | "following") {
    // Collections arrive as { items, nextCursor }; a bare array is accepted too.
    const found = await get<RawUser[] | Page<RawUser>>(`${API}/profiles/${userId}/${list}/`);
    return (Array.isArray(found) ? found : found.items).map(mapUser);
  },

  async communityPosts(name: string) {
    // The club screen resolves the community by name; list endpoint returns all.
    const communities = await get<RawCommunity[]>(`${API}/communities/`);
    const community = communities.find((c) => c.name === name);
    if (!community) return [];
    const posts = await get<RawPost[]>(`${API}/communities/${community.id}/posts/`);
    return posts.map(mapPost);
  },

  async feed(type: FeedType, cursor: string | null, signal?: AbortSignal) {
    const page = await get<Page<RawPost>>(`${API}/feed/`, { type, cursor }, signal);
    return { items: page.items.map(mapPost), nextCursor: page.nextCursor };
  },

  async post(id: string) {
    return mapPost(await get<RawPost>(`${API}/posts/${id}/`));
  },

  async postsBy(userId: string) {
    const posts = await get<RawPost[]>(`${API}/users/${userId}/posts/`);
    return posts.map(mapPost);
  },

  async bookmarks() {
    const posts = await get<RawPost[]>(`${API}/bookmarks/`);
    return posts.map(mapPost);
  },

  async setLiked(id: string, liked: boolean) {
    await request(`${API}/posts/${id}/like/`, { method: liked ? "POST" : "DELETE" });
  },

  async setBookmarked(id: string, bookmarked: boolean) {
    await request(`${API}/posts/${id}/bookmark/`, { method: bookmarked ? "POST" : "DELETE" });
  },

  async createPost(post: NewPost, onProgress: (share: number) => void) {
    onProgress(0.3);
    const created = await send<RawPost>("POST", `${API}/posts/`, post);
    onProgress(1);
    return mapPost(created);
  },

  async reportPost(id: string, reason: string) {
    await send("POST", `${API}/posts/${id}/report/`, { reason });
  },

  async blockUser(id: string) {
    await send("POST", `${API}/users/${id}/block/`);
  },

  async comments(postId: string) {
    const comments = await get<RawComment[]>(`${API}/posts/${postId}/comments/`);
    return comments.map(mapComment);
  },

  async addComment(postId: string, body: string) {
    const comment = await send<RawComment>("POST", `${API}/posts/${postId}/comments/`, { body });
    return mapComment(comment);
  },

  async conversations() {
    const conversations = await get<RawConversation[]>(`${API}/conversations/`);
    return conversations.map(mapConversation);
  },

  async messages(conversationId: string) {
    const messages = await get<RawMessage[]>(`${API}/conversations/${conversationId}/messages/`);
    return messages.map(mapMessage);
  },

  async sendMessage(conversationId: string, body: string, image: string | null) {
    const message = await send<RawMessage>("POST", `${API}/conversations/${conversationId}/messages/`, { body, image });
    return mapMessage(message);
  },

  async markRead(conversationId: string) {
    await send("POST", `${API}/conversations/${conversationId}/read/`);
  },

  async notifications() {
    const notifications = await get<RawNotification[]>(`${API}/notifications/`);
    return notifications.map(mapNotification);
  },

  async markNotificationsRead() {
    await send("POST", `${API}/notifications/read/`);
  },

  async communities() {
    const communities = await get<RawCommunity[]>(`${API}/communities/`);
    return communities.map(mapCommunity);
  },

  async communityCategories() {
    return get<CommunityCategory[]>(`${API}/groups/categories/`);
  },

  async createCommunity(input) {
    const community = await send<RawCommunity>("POST", `${API}/communities/`, {
      name: input.name,
      about: input.about,
      category: input.category,
      visibility: input.visibility ?? "public",
    });
    return mapCommunity(community);
  },

  async setJoined(id: string, joined: boolean) {
    await request(`${API}/communities/${id}/join/`, { method: joined ? "POST" : "DELETE" });
  },

  async events() {
    const events = await get<RawEvent[]>(`${API}/events/`);
    return events.map(mapEvent);
  },

  async setAttending(id: string, attending: boolean) {
    await request(`${API}/events/${id}/attend/`, { method: attending ? "POST" : "DELETE" });
  },

  async search(query: string, signal?: AbortSignal) {
    const results = await get<{ people: RawUser[]; communities: RawCommunity[]; posts: RawPost[] }>(
      `${API}/search/`,
      { q: query },
      signal,
    );
    return {
      people: results.people.map(mapUser),
      communities: results.communities.map(mapCommunity),
      posts: results.posts.map(mapPost),
    };
  },
};
