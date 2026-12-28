import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native";
import { useConversations } from "@/lib/queries";
import { tabList } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const tabs = usePlatformTabsOptions();
  const c = useThemeColors();
  const unread = useConversations().data?.reduce((sum, x) => sum + x.unread, 0) ?? 0;
  return (
    <NativeTabs {...tabs} tintColor={c.primary} indicatorColor={c.primaryTint} labelVisibilityMode="labeled">
      {tabList.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
          {tab.name === "messages" && unread ? <NativeTabs.Trigger.Badge>{String(unread)}</NativeTabs.Trigger.Badge> : null}
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
