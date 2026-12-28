// The tabs, once: the phone layout and the Quick view layout both map over this list.
// `web` is the Lucide icon Quick view draws; the phones draw their own system icons (`sf`, `md`).
export const tabList = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "explore", title: "Explore", sf: { default: "safari", selected: "safari.fill" }, md: "explore", web: "compass" },
  { name: "create", title: "Create", sf: { default: "plus.app.fill", selected: "plus.app.fill" }, md: "add_box", web: "plus" },
  { name: "messages", title: "Messages", sf: { default: "bubble.left.and.bubble.right", selected: "bubble.left.and.bubble.right.fill" }, md: "forum", web: "messages" },
  { name: "profile", title: "Profile", sf: { default: "person", selected: "person.fill" }, md: "person", web: "user" },
] as const;
