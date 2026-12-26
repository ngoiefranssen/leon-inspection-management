import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { AppDrawer } from '@/components/layout/BurgerMenu';
import { AppTabBar } from '@/components/layout/AppTabBar';
import { Colors } from '@/theme';

export default function AppLayout() {
  return (
    <View style={styles.root}>
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="dashboard/index" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="trucks" options={{ title: 'Trucks' }} />
      <Tabs.Screen name="inspection/index" options={{ title: 'Inspection' }} />
      <Tabs.Screen name="profile/index" options={{ title: 'Profile' }} />
      {/* Hidden routes (no tab) */}
      <Tabs.Screen name="weighbridge/index" options={{ href: null }} />
      <Tabs.Screen name="notifications/index" options={{ tabBarButton: () => null }} />
      <Tabs.Screen name="inspection/create" options={{ href: null }} />
      <Tabs.Screen name="inspection/[id]" options={{ href: null }} />
      <Tabs.Screen name="weighbridge/create" options={{ href: null }} />
      <Tabs.Screen name="weighbridge/[id]" options={{ href: null }} />
      <Tabs.Screen name="reports/index" options={{ href: null }} />
      <Tabs.Screen name="reports/[id]" options={{ href: null }} />
      <Tabs.Screen name="settings/index" options={{ tabBarButton: () => null }} />
      <Tabs.Screen name="modules" options={{ tabBarButton: () => null }} />
    </Tabs>
    <AppDrawer />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
});
