import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { Colors, Radius, Spacing } from '@/theme';
import { useI18n } from '@/i18n';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const ICONS: Record<string, { active: IconName; inactive: IconName }> = {
  'dashboard/index': { active: 'view-dashboard', inactive: 'view-dashboard-outline' },
  trucks: { active: 'truck', inactive: 'truck-outline' },
  'inspection/index': { active: 'clipboard-check', inactive: 'clipboard-check-outline' },
  'profile/index': { active: 'account-circle', inactive: 'account-circle-outline' },
};

export function AppTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useI18n();
  const labels: Record<string, string> = {
    'dashboard/index': t('dashboard'),
    trucks: t('trucks'),
    'inspection/index': t('inspection'),
    'profile/index': t('profile'),
  };
  const routes = state.routes.filter((route) => {
    const options = descriptors[route.key]?.options;
    if (!options || options.href === null || options.tabBarButton) return false;
    return true;
  });

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, Spacing.sm) }]}>
      {routes.map((route) => {
        const options = descriptors[route.key].options;
        const focused = state.routes[state.index]?.key === route.key;
        const icons = ICONS[route.name] ?? { active: 'circle', inactive: 'circle-outline' };
        const label = labels[route.name] ?? (typeof options.title === 'string' ? options.title : route.name);
        const color = focused ? Colors.tabBarActive : Colors.tabBarInactive;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={({ pressed }) => [styles.item, pressed && styles.itemPressed, webItem]}
          >
            <View style={[styles.iconSlot, focused && styles.iconSlotActive]}>
              <MaterialCommunityIcons name={focused ? icons.active : icons.inactive} size={22} color={color} />
            </View>
            <Text style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const webItem = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as const) : null;

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Colors.tabBarBackground,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    gap: 2,
    paddingBottom: 2,
  },
  itemPressed: { opacity: 0.72 },
  iconSlot: {
    minWidth: 52,
    height: 30,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSlotActive: { backgroundColor: Colors.primarySurface },
  label: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0,
    fontWeight: '500',
    color: Colors.tabBarInactive,
  },
  labelActive: { color: Colors.tabBarActive, fontWeight: '700' },
});
