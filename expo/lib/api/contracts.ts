import { z } from "zod";

// The shapes every screen reads. The sample data layer and the Django API layer both return these,
// so a screen never knows which one it is talking to.

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  handle: z.string(),
  course: z.string(),
  bio: z.string(),
  followers: z.number(),
  following: z.number(),
  isFollowing: z.boolean(),
  verified: z.boolean(),
});
export type User = z.infer<typeof UserSchema>;

export const PostSchema = z.object({
  id: z.string(),
  author: UserSchema,
  community: z.string().nullable(),
  body: z.string(),
  /** A URL from the API, or the key of a bundled sample picture. */
  image: z.string().nullable(),
  createdAt: z.number(),
  likes: z.number(),
  liked: z.boolean(),
  bookmarked: z.boolean(),
  comments: z.number(),
});
export type Post = z.infer<typeof PostSchema>;

export const CommentSchema = z.object({
  id: z.string(),
  postId: z.string(),
  author: UserSchema,
  body: z.string(),
  createdAt: z.number(),
});
export type Comment = z.infer<typeof CommentSchema>;

export const ConversationSchema = z.object({
  id: z.string(),
  title: z.string(),
  isGroup: z.boolean(),
  members: z.array(UserSchema),
  lastMessage: z.string(),
  lastAt: z.number(),
  unread: z.number(),
  online: z.boolean(),
});
export type Conversation = z.infer<typeof ConversationSchema>;

export const MessageSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  authorId: z.string(),
  body: z.string(),
  image: z.string().nullable(),
  createdAt: z.number(),
  seen: z.boolean(),
});
export type Message = z.infer<typeof MessageSchema>;

export const NotificationSchema = z.object({
  id: z.string(),
  kind: z.enum(["like", "comment", "follow", "event", "community"]),
  actor: UserSchema,
  text: z.string(),
  createdAt: z.number(),
  read: z.boolean(),
  postId: z.string().nullable(),
});
export type Notification = z.infer<typeof NotificationSchema>;

export const CommunitySchema = z.object({
  id: z.string(),
  name: z.string(),
  about: z.string(),
  members: z.number(),
  joined: z.boolean(),
});
export type Community = z.infer<typeof CommunitySchema>;

export type CommunityCategory = { id: string; name: string; slug: string };

export type NewCommunity = {
  name: string;
  about: string;
  category?: string;
  visibility?: "public" | "private";
};

export const EventSchema = z.object({
  id: z.string(),
  title: z.string(),
  place: z.string(),
  startsAt: z.number(),
  going: z.number(),
  attending: z.boolean(),
  live: z.boolean(),
  organizer: z.string(),
  image: z.string().nullable(),
});
export type CampusEvent = z.infer<typeof EventSchema>;

export type Page<T> = { items: T[]; nextCursor: string | null };
export type FeedType = "for-you" | "following" | "campus";

export const NewPostSchema = z.object({
  body: z.string().trim().min(1, "Write something first").max(600, "Keep it under 600 characters"),
  community: z.string().nullable(),
  image: z.string().nullable(),
});
export type NewPost = z.infer<typeof NewPostSchema>;

export type SearchResults = { people: User[]; communities: Community[]; posts: Post[] };

export const StorySchema = z.object({
  id: z.string(),
  name: z.string(),
  avatarId: z.string(),
  isClub: z.boolean(),
  /** The signed-in person's own slot, which starts a new post. */
  own: z.boolean(),
  image: z.string().nullable(),
});
export type Story = z.infer<typeof StorySchema>;

export const ProfileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(50, "Keep your name under 50 characters"),
  course: z.string().trim().max(80, "Keep your course under 80 characters"),
  bio: z.string().trim().max(160, "Keep your bio under 160 characters"),
});
export type ProfileUpdate = z.infer<typeof ProfileUpdateSchema>;
