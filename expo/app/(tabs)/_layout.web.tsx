import { Tabs } from "expo-router/js-tabs";
import { View } from "react-native";

import { Icon } from "@/components/app/Icon";
import { FloatingTabBar } from "@/components/floating-tab-bar";
import { useConversations } from "@/lib/queries";
import { tabList } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const c = useThemeColors();
  const unread = useConversations().data?.reduce((sum, x) => sum + x.unread, 0) ?? 0;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary }} tabBar={(props) => <FloatingTabBar {...props} />}>
      {tabList.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarBadge: tab.name === "messages" && unread ? unread : undefined,
            tabBarIcon: ({ color, focused }) =>
              tab.name === "create" ? (
                <View style={{ width: 40, height: 28, borderRadius: 10, backgroundColor: c.primary, alignItems: "center", justifyContent: "center" }}>
                  <Icon name="plus" size={20} color={c.primaryForeground} />
                </View>
              ) : (
                <Icon name={tab.web} size={24} color={String(color)} filled={focused && tab.name !== "explore"} />
              ),
          }}
        />
      ))}
    </Tabs>
  );
}
