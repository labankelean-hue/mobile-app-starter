import type {
  CampusEvent, Comment, Community, CommunityCategory, Conversation, FeedType, Message, NewCommunity, NewPost, Notification, Page, Post, ProfileUpdate, SearchResults, Story, User,
} from "@/lib/api/contracts";

/** Everything the screens can ask for. `mock.ts` answers with sample content; the Django layer will answer the same way. */
export interface DataSource {
  me(): Promise<User>;
  updateMe(update: ProfileUpdate): Promise<User>;
  stories(): Promise<Story[]>;
  trending(): Promise<string[]>;
  suggestedPeople(): Promise<User[]>;
  setFollowing(userId: string, following: boolean): Promise<void>;
  user(id: string): Promise<User>;
  people(userId: string, list: "followers" | "following"): Promise<User[]>;
  communityPosts(name: string): Promise<Post[]>;
  feed(type: FeedType, cursor: string | null, signal?: AbortSignal): Promise<Page<Post>>;
  post(id: string): Promise<Post>;
  postsBy(userId: string): Promise<Post[]>;
  bookmarks(): Promise<Post[]>;
  setLiked(id: string, liked: boolean): Promise<void>;
  setBookmarked(id: string, bookmarked: boolean): Promise<void>;
  createPost(post: NewPost, onProgress: (share: number) => void): Promise<Post>;
  reportPost(id: string, reason: string): Promise<void>;
  blockUser(id: string): Promise<void>;
  comments(postId: string): Promise<Comment[]>;
  addComment(postId: string, body: string): Promise<Comment>;
  conversations(): Promise<Conversation[]>;
  messages(conversationId: string): Promise<Message[]>;
  sendMessage(conversationId: string, body: string, image: string | null): Promise<Message>;
  markRead(conversationId: string): Promise<void>;
  notifications(): Promise<Notification[]>;
  markNotificationsRead(): Promise<void>;
  communities(): Promise<Community[]>;
  communityCategories(): Promise<CommunityCategory[]>;
  createCommunity(input: NewCommunity): Promise<Community>;
  setJoined(id: string, joined: boolean): Promise<void>;
  events(): Promise<CampusEvent[]>;
  setAttending(id: string, attending: boolean): Promise<void>;
  search(query: string, signal?: AbortSignal): Promise<SearchResults>;
}
