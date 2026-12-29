import type { LucideIcon } from "lucide-react-native";
import BadgeCheck from "lucide-react-native/icons/badge-check";
import Bell from "lucide-react-native/icons/bell";
import Bookmark from "lucide-react-native/icons/bookmark";
import Camera from "lucide-react-native/icons/camera";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Compass from "lucide-react-native/icons/compass";
import Ellipsis from "lucide-react-native/icons/ellipsis";
import Heart from "lucide-react-native/icons/heart";
import House from "lucide-react-native/icons/house";
import ImageIcon from "lucide-react-native/icons/image";
import MapPin from "lucide-react-native/icons/map-pin";
import MessageCircle from "lucide-react-native/icons/message-circle";
import MessagesSquare from "lucide-react-native/icons/messages-square";
import Play from "lucide-react-native/icons/play";
import Plus from "lucide-react-native/icons/plus";
import Search from "lucide-react-native/icons/search";
import Send from "lucide-react-native/icons/send";
import Settings from "lucide-react-native/icons/settings";
import Share2 from "lucide-react-native/icons/share-2";
import User from "lucide-react-native/icons/user";
import Users from "lucide-react-native/icons/users";
import Volume2 from "lucide-react-native/icons/volume-2";
import VolumeX from "lucide-react-native/icons/volume-x";
import X from "lucide-react-native/icons/x";

// The app's icon set (Lucide), imported one by one so only these ship in the app.
const icons = {
  verified: BadgeCheck, bell: Bell, bookmark: Bookmark, calendar: CalendarDays, camera: Camera, compass: Compass, more: Ellipsis, heart: Heart,
  home: House, image: ImageIcon, pin: MapPin, comment: MessageCircle, messages: MessagesSquare, play: Play, plus: Plus,
  search: Search, send: Send, settings: Settings, share: Share2, user: User, users: Users, sound: Volume2, muted: VolumeX, close: X,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

export function Icon({ name, size = 22, color, filled }: { name: IconName; size?: number; color: string; filled?: boolean }) {
  const Glyph = icons[name];
  return <Glyph size={size} color={color} strokeWidth={2} fill={filled ? color : "none"} />;
}
