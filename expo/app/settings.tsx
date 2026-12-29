import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { signOut } from "@/lib/api/auth";
import { usingSampleData } from "@/lib/data";
import { readable } from "@/lib/layout";
import { setSession } from "@/lib/session";

const KEY = "tumconnect.settings";
const defaults = { privateAccount: false, showActive: true, personalised: true };
type Settings = typeof defaults;

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState<Settings>(defaults);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => {
      if (raw) setSettings({ ...defaults, ...(JSON.parse(raw) as Partial<Settings>) });
    });
  }, []);

  const set = (change: Partial<Settings>) => {
    const next = { ...settings, ...change };
    setSettings(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next));
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={[readable, { padding: 20, paddingBottom: insets.bottom + 32, gap: 32 }]}>
      <View className="gap-item">
        <Text accessibilityRole="header" className="text-[22px] font-bold">
          Privacy
        </Text>
        <View className="gap-stack rounded-card bg-card p-inset">
          <Toggle label="Private account" detail="Only people you approve see your posts" value={settings.privateAccount} onChange={(v) => set({ privateAccount: v })} />
          <Toggle label="Show when I'm active" detail="Friends see a mark when you're online" value={settings.showActive} onChange={(v) => set({ showActive: v })} />
          <Toggle label="Personalised For you" detail="Use what you like and follow to pick posts" value={settings.personalised} onChange={(v) => set({ personalised: v })} />
        </View>
        <Text className="text-[13px] text-muted-foreground">These choices are kept on this phone for now.</Text>
      </View>
      <View className="gap-item">
        <Text accessibilityRole="header" className="text-[22px] font-bold">
          Account
        </Text>
        <Text className="text-[17px] leading-[24px] text-muted-foreground">
          {usingSampleData
            ? "TUM Connect is showing example campus posts, people and messages. Signing in with your own account arrives when the app is connected to the university's server."
            : "You're signed in to TUM Connect."}
        </Text>
        {usingSampleData ? null : (
        <Button
          variant="tinted"
          onPress={async () => {
            await signOut().catch(() => {});
            setSession("signed-out");
          }}
        >
          Log out
        </Button>
        )}
      </View>
    </ScrollView>
  );
}
