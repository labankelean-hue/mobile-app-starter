import type { CampusEvent, Comment, Community, Conversation, Message, Notification, Post, Story, User } from "@/lib/api/contracts";

import { paginate } from "./paginate";
import type { DataSource } from "./source";

// Sample campus content, kept apart from the API layer. Everything here lives in memory and resets on relaunch.

const MIN = 60_000;
const HOUR = 60 * MIN;
const now = Date.now();
const wait = (ms = 350) => new Promise<void>((r) => setTimeout(r, ms));
let seq = 1000;
const nextId = (p: string) => `${p}${++seq}`;

const u = (id: string, name: string, handle: string, course: string, bio: string, followers: number, following: number, isFollowing: boolean): User =>
  ({ id, name, handle, course, bio, followers, following, isFollowing, verified: ["me", "u2", "u6"].includes(id) });

let me = u("me", "Amina Said", "amina.said", "BSc Mechatronic Engineering, Year 3", "Robotics Club lead. Builds things that roll, sometimes on purpose.", 412, 268, false);
const brian = u("u1", "Brian Otieno", "brian.o", "BSc Computer Science, Year 2", "Coast Coders. Chapati enthusiast.", 890, 301, true);
const zawadi = u("u2", "Zawadi Mwangi", "zawadi", "BSc Marine Engineering, Year 4", "Ships, tides and deadlines.", 1240, 412, true);
const hassan = u("u3", "Hassan Ali", "hassan.ali", "Diploma in Civil Engineering", "Sharks FC number 9.", 655, 190, true);
const faith = u("u4", "Faith Wanjiru", "faithw", "BCom Finance, Year 1", "New here. Show me the good mahamri.", 132, 240, false);
const kelvin = u("u5", "Kelvin Mutua", "kelvin.mutua", "BSc Electrical Engineering, Year 3", "Sound guy at every campus gig.", 508, 377, false);
const mwana = u("u6", "Mwanaisha Juma", "mwanaisha", "BA Journalism, Year 2", "Writes for the TUM Voice.", 2103, 512, true);
const dennis = u("u7", "Dennis Kiprop", "kiprop", "BSc Mathematics, Year 4", "Class rep. Ask me about the timetable.", 344, 198, false);
let people = [brian, zawadi, hassan, faith, kelvin, mwana, dennis];

const p = (id: string, author: User, minutesAgo: number, body: string, community: string | null, image: string | null, likes: number, comments: number, liked = false, bookmarked = false): Post =>
  ({ id, author, community, body, image, createdAt: now - minutesAgo * MIN, likes, liked, bookmarked, comments });

let posts: Post[] = [
  p("p1", brian, 14, "36 hours in and our tide-alert app finally sends a text when the ferry queue passes 40 minutes. Judges come round at 4. #HackTheCoast", "Coast Coders", "hackathon", 128, 2, true),
  p("p2", mwana, 52, "Library closes at 10pm all of exam week, not 8. Confirmed with the desk this morning. #ExamWeek", null, null, 311, 1, false, true),
  p("p3", hassan, 95, "Sharks 2, Pwani 1. Last-minute header. See you all at the semis on Saturday. #SharksFC", "TUM Sharks FC", "football", 402, 2, true),
  p("p4", me, 180, "Line follower finally takes the sharp corner without leaving the table. Third chassis was the charm.", "Robotics Club", "robotics", 96, 1),
  p("p5", zawadi, 260, "Window seat, second floor, sea breeze. If you know, you know.", null, "library", 187, 0),
  p("p6", kelvin, 400, "Open mic last night was something else. Thank you to everyone who stayed for the last set. #OpenMic", "Drama Society", "concert", 254, 0, false, true),
  p("p7", dennis, 610, "Maths 4 timetable change: Thursday's Real Analysis moves to LH 3, same time.", "Mathematics '27", null, 41, 0),
  p("p8", faith, 800, "Where does a first year find decent mahamri near the main gate before 8am?", null, null, 63, 0),
  p("p9", zawadi, 1500, "Four years, one gown. Marine Engineering class of this year, we made it. #Graduation", "Marine Engineering", "graduation", 932, 0, true),
  p("p10", brian, 2100, "Selling a barely used scientific calculator, Casio fx-991. Message me.", null, null, 12, 0),
  p("p11", mwana, 2900, "TUM Voice is looking for two photographers for next term. Portfolio not required, curiosity is.", null, null, 77, 0),
  p("p12", hassan, 4300, "Training moves to 5pm this week because of the heat. Bring water.", "TUM Sharks FC", null, 58, 0),
];

let comments: Comment[] = [
  { id: "c1", postId: "p1", author: zawadi, body: "The ferry queue one is genius. Good luck with the judges.", createdAt: now - 9 * MIN },
  { id: "c2", postId: "p1", author: me, body: "Send the link when it is live, I cross every morning.", createdAt: now - 6 * MIN },
  { id: "c3", postId: "p2", author: faith, body: "Thank you, I was about to pack up.", createdAt: now - 40 * MIN },
  { id: "c4", postId: "p3", author: kelvin, body: "That header. I lost my voice.", createdAt: now - 80 * MIN },
  { id: "c5", postId: "p3", author: brian, body: "Saturday, we are there.", createdAt: now - 70 * MIN },
  { id: "c6", postId: "p4", author: brian, body: "Third chassis! What changed?", createdAt: now - 150 * MIN },
];

let conversations: Conversation[] = [
  { id: "t1", title: "Robotics Club", isGroup: true, members: [brian, kelvin, dennis], lastMessage: "Kelvin: I can bring the spare motor driver", lastAt: now - 8 * MIN, unread: 3, online: false },
  { id: "t2", title: "Zawadi Mwangi", isGroup: false, members: [zawadi], lastMessage: "Same window seat tomorrow?", lastAt: now - 47 * MIN, unread: 1, online: true },
  { id: "t3", title: "Brian Otieno", isGroup: false, members: [brian], lastMessage: "You: Send the link when it is live", lastAt: now - 3 * HOUR, unread: 0, online: true },
  { id: "t4", title: "Mechatronics Year 3", isGroup: true, members: [dennis, faith, hassan], lastMessage: "Dennis: Lab report is due Friday noon", lastAt: now - 22 * HOUR, unread: 0, online: false },
  { id: "t5", title: "Mwanaisha Juma", isGroup: false, members: [mwana], lastMessage: "Can I quote you for the Voice?", lastAt: now - 50 * HOUR, unread: 0, online: false },
];

const m = (id: string, conversationId: string, authorId: string, minutesAgo: number, body: string, seen = true): Message =>
  ({ id, conversationId, authorId, body, image: null, createdAt: now - minutesAgo * MIN, seen });

let messages: Message[] = [
  m("m1", "t1", "u7", 64, "Are we still meeting in Workshop B at 4?"),
  m("m2", "t1", "me", 60, "Yes. I will have the new chassis with me."),
  m("m3", "t1", "u1", 21, "Bringing my laptop for the PID tuning"),
  m("m4", "t1", "u5", 8, "I can bring the spare motor driver"),
  m("m5", "t2", "me", 120, "That seat by the window is the only place I can study."),
  m("m6", "t2", "u2", 47, "Same window seat tomorrow?"),
  m("m7", "t3", "u1", 200, "Judges come round at 4, wish us luck"),
  m("m8", "t3", "me", 180, "Send the link when it is live"),
  m("m9", "t4", "u7", 22 * 60, "Lab report is due Friday noon"),
  m("m10", "t5", "u6", 50 * 60, "Can I quote you for the Voice?"),
];

let notifications: Notification[] = [
  { id: "n1", kind: "comment", actor: brian, text: "commented on your post: Third chassis! What changed?", createdAt: now - 150 * MIN, read: false, postId: "p4" },
  { id: "n2", kind: "like", actor: zawadi, text: "and 23 others liked your post", createdAt: now - 170 * MIN, read: false, postId: "p4" },
  { id: "n3", kind: "follow", actor: faith, text: "started following you", createdAt: now - 5 * HOUR, read: false, postId: null },
  { id: "n4", kind: "event", actor: hassan, text: "is going to Sharks vs Mombasa Poly, the semi-final", createdAt: now - 9 * HOUR, read: true, postId: null },
  { id: "n5", kind: "community", actor: kelvin, text: "invited you to Drama Society", createdAt: now - 26 * HOUR, read: true, postId: null },
  { id: "n6", kind: "like", actor: mwana, text: "liked your comment", createdAt: now - 49 * HOUR, read: true, postId: "p1" },
];

let communities: Community[] = [
  { id: "g1", name: "Robotics Club", about: "Build nights every Wednesday in Workshop B.", members: 184, joined: true },
  { id: "g2", name: "Coast Coders", about: "Hackathons, study jams and code reviews.", members: 520, joined: true },
  { id: "g3", name: "TUM Sharks FC", about: "Fixtures, results and training times.", members: 1310, joined: false },
  { id: "g4", name: "Drama Society", about: "Open mics, plays and the end-of-term show.", members: 267, joined: false },
  { id: "g5", name: "Marine Engineering", about: "Notes, sea-time stories and internships.", members: 342, joined: false },
  { id: "g6", name: "TUM Voice", about: "The student newsroom.", members: 908, joined: false },
];

let events: CampusEvent[] = [
  { id: "e1", title: "Hack the Coast", place: "Lecture Hall 1", startsAt: now - 2 * HOUR, going: 212, attending: true, live: true, image: "hackathon", organizer: "Coast Coders" },
  { id: "e2", title: "Open mic night", place: "Amphitheatre", startsAt: now + 5 * HOUR, going: 148, attending: false, live: false, image: "concert", organizer: "Drama Society" },
  { id: "e3", title: "Sharks vs Mombasa Poly", place: "Main pitch", startsAt: now + 50 * HOUR, going: 530, attending: false, live: false, image: "football", organizer: "TUM Sharks FC" },
  { id: "e4", title: "Graduation rehearsal", place: "Graduation Square", startsAt: now + 96 * HOUR, going: 870, attending: false, live: false, image: "graduation", organizer: "Office of the Registrar" },
];

const stories: Story[] = [
  { id: "s0", name: "Your story", avatarId: "me", isClub: false, own: true, image: null },
  { id: "s1", name: "Zawadi", avatarId: "u2", isClub: false, own: false, image: "library" },
  { id: "s2", name: "Robotics Club", avatarId: "g1", isClub: true, own: false, image: "robotics" },
  { id: "s3", name: "Hassan", avatarId: "u3", isClub: false, own: false, image: "football" },
  { id: "s4", name: "Coast Coders", avatarId: "g2", isClub: true, own: false, image: "hackathon" },
  { id: "s5", name: "Kelvin", avatarId: "u5", isClub: false, own: false, image: "concert" },
];
const trending = ["#HackTheCoast", "#ExamWeek", "#SharksFC", "#OpenMic", "#Graduation"];
const suggestedIds = ["u4", "u5", "u7"];

const blocked = new Set<string>();
const reports: { postId: string; reason: string; at: number }[] = [];
const visible = () => posts.filter((x) => !blocked.has(x.author.id));
const find = (id: string) => {
  const post = posts.find((x) => x.id === id);
  if (!post) throw new Error("not-found");
  return post;
};
const patch = (id: string, change: (post: Post) => Post) => {
  posts = posts.map((x) => (x.id === id ? change(x) : x));
};

export const mockSource: DataSource = {
  async me() {
    await wait(100);
    return me;
  },
  async updateMe(update) {
    await wait(300);
    me = { ...me, ...update };
    posts = posts.map((x) => (x.author.id === "me" ? { ...x, author: me } : x));
    return me;
  },
  async stories() {
    await wait(200);
    return stories;
  },
  async trending() {
    await wait(200);
    return trending;
  },
  async suggestedPeople() {
    await wait();
    return people.filter((x) => suggestedIds.includes(x.id) && !blocked.has(x.id));
  },
  async setFollowing(userId, following) {
    await wait(200);
    people = people.map((x) => (x.id === userId && x.isFollowing !== following ? { ...x, isFollowing: following, followers: x.followers + (following ? 1 : -1) } : x));
    const fresh = people.find((x) => x.id === userId);
    if (fresh) posts = posts.map((x) => (x.author.id === userId ? { ...x, author: fresh } : x));
  },
  async user(id) {
    await wait(200);
    const found = id === me.id ? me : people.find((x) => x.id === id);
    if (!found || blocked.has(id)) throw new Error("not-found");
    return found;
  },
  async people(userId, list) {
    await wait();
    const others = people.filter((x) => x.id !== userId && !blocked.has(x.id));
    if (userId === me.id) return list === "following" ? others.filter((x) => x.isFollowing) : others.filter((_, i) => i % 2 === 0);
    const owner = people.find((x) => x.id === userId);
    const circle = others.filter((_, i) => (i + userId.length + userId.charCodeAt(userId.length - 1)) % 2 === (list === "followers" ? 0 : 1));
    return list === "followers" && owner?.isFollowing ? [me, ...circle] : circle;
  },
  async communityPosts(name) {
    await wait();
    return visible().filter((x) => x.community === name);
  },
  async feed(type, cursor) {
    await wait(450);
    const all = visible();
    const list = type === "following" ? all.filter((x) => x.author.isFollowing) : type === "campus" ? all.filter((x) => x.community) : all;
    return paginate(list, cursor, 5);
  },
  async post(id) {
    await wait(150);
    return find(id);
  },
  async postsBy(userId) {
    await wait();
    return posts.filter((x) => x.author.id === userId);
  },
  async bookmarks() {
    await wait();
    return visible().filter((x) => x.bookmarked);
  },
  async setLiked(id, liked) {
    await wait(200);
    patch(id, (x) => (x.liked === liked ? x : { ...x, liked, likes: x.likes + (liked ? 1 : -1) }));
  },
  async setBookmarked(id, bookmarked) {
    await wait(200);
    patch(id, (x) => ({ ...x, bookmarked }));
  },
  async createPost(input, onProgress) {
    // A picture takes a moment to send; text alone goes at once.
    const steps = input.image ? 6 : 2;
    for (let i = 1; i <= steps; i++) {
      await wait(180);
      onProgress(i / steps);
    }
    const post: Post = { id: nextId("p"), author: me, community: input.community, body: input.body.trim(), image: input.image, createdAt: Date.now(), likes: 0, liked: false, bookmarked: false, comments: 0 };
    posts = [post, ...posts];
    return post;
  },
  async reportPost(postId, reason) {
    await wait(200);
    reports.push({ postId, reason, at: Date.now() });
  },
  async blockUser(id) {
    await wait(200);
    blocked.add(id);
  },
  async comments(postId) {
    await wait();
    return comments.filter((c) => c.postId === postId && !blocked.has(c.author.id));
  },
  async addComment(postId, body) {
    await wait(250);
    const comment: Comment = { id: nextId("c"), postId, author: me, body: body.trim(), createdAt: Date.now() };
    comments = [...comments, comment];
    patch(postId, (x) => ({ ...x, comments: x.comments + 1 }));
    return comment;
  },
  async conversations() {
    await wait();
    return [...conversations].sort((a, b) => b.lastAt - a.lastAt);
  },
  async messages(conversationId) {
    await wait(250);
    return messages.filter((x) => x.conversationId === conversationId);
  },
  async sendMessage(conversationId, body, image) {
    await wait(250);
    const message: Message = { id: nextId("m"), conversationId, authorId: me.id, body: body.trim(), image, createdAt: Date.now(), seen: false };
    messages = [...messages, message];
    conversations = conversations.map((c) =>
      c.id === conversationId ? { ...c, lastMessage: `You: ${image && !body.trim() ? "Photo" : body.trim()}`, lastAt: message.createdAt } : c,
    );
    return message;
  },
  async markRead(conversationId) {
    conversations = conversations.map((c) => (c.id === conversationId ? { ...c, unread: 0 } : c));
  },
  async notifications() {
    await wait();
    return notifications;
  },
  async markNotificationsRead() {
    notifications = notifications.map((n) => ({ ...n, read: true }));
  },
  async communities() {
    await wait();
    return communities;
  },
  async communityCategories() {
    await wait(150);
    return [
      { id: "cat-clubs", name: "Clubs & societies", slug: "clubs" },
      { id: "cat-sports", name: "Sports", slug: "sports" },
      { id: "cat-academic", name: "Academic", slug: "academic" },
      { id: "cat-arts", name: "Arts & culture", slug: "arts" },
      { id: "cat-tech", name: "Technology", slug: "technology" },
      { id: "cat-social", name: "Social", slug: "social" },
    ];
  },
  async createCommunity(input) {
    await wait(400);
    const community: Community = {
      id: `g${Date.now()}`,
      name: input.name,
      about: input.about,
      members: 1,
      joined: true,
    };
    communities = [community, ...communities];
    return community;
  },
  async setJoined(id, joined) {
    await wait(200);
    communities = communities.map((c) => (c.id === id && c.joined !== joined ? { ...c, joined, members: c.members + (joined ? 1 : -1) } : c));
  },
  async events() {
    await wait();
    return events;
  },
  async setAttending(id, attending) {
    await wait(200);
    events = events.map((e) => (e.id === id && e.attending !== attending ? { ...e, attending, going: e.going + (attending ? 1 : -1) } : e));
  },
  async search(query) {
    await wait(250);
    const q = query.trim().toLowerCase();
    const has = (...parts: string[]) => parts.some((s) => s.toLowerCase().includes(q));
    return {
      people: people.filter((x) => !blocked.has(x.id) && has(x.name, x.handle, x.course)),
      communities: communities.filter((c) => has(c.name, c.about)),
      posts: visible().filter((x) => has(x.body, x.community ?? "")),
    };
  },
};
