import type { TabAction } from "@/components/tab-action";

// The tabs, once: the phone layout and the Quick view layout both map over this list.
export const tabList = [
  { name: "index", title: "Feed", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "explore", title: "Explore", sf: { default: "safari", selected: "safari.fill" }, md: "explore", web: "explore" },
  { name: "messages", title: "Messages", sf: { default: "bubble.left.and.bubble.right", selected: "bubble.left.and.bubble.right.fill" }, md: "forum", web: "forum" },
  { name: "profile", title: "Profile", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
] as const;

export const tabAction: TabAction = { title: "New post", sf: "square.and.pencil", md: "edit", web: "edit", href: "/compose" };
