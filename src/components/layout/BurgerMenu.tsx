import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { useUIStore } from '@/store';
import { OPERATION_MENU } from '@/navigation/operationsMenu';
import { SearchBar } from '@/components/forms/SearchBar';

export function BurgerButton() {
  const openMenu = useUIStore((s) => s.openMenu);

  return (
    <TouchableOpacity
      onPress={openMenu}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel="Ouvrir le menu"
      hitSlop={8}
    >
      <MaterialCommunityIcons name="menu" size={26} color={Colors.textInverse} />
    </TouchableOpacity>
  );
}

export function AppDrawer() {
  const menuOpen = useUIStore((s) => s.menuOpen);
  const closeMenu = useUIStore((s) => s.closeMenu);
  const [search, setSearch] = useState('');
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const panelWidth = Math.min(340, Math.round(width * 0.84));
  const translateX = useRef(new Animated.Value(-panelWidth)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: menuOpen ? 0 : -panelWidth,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [menuOpen, panelWidth, translateX]);

  const goTo = (href: string) => {
    setSearch('');
    closeMenu();
    router.push(href as never);
  };

  const query = search.trim().toLowerCase();
  const visibleItems = OPERATION_MENU.filter((item) => (
    !query || `${item.label} ${item.description ?? ''}`.toLowerCase().includes(query)
  ));

  return (
    <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={closeMenu} statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={closeMenu} accessibilityLabel="Fermer le menu" />
        <Animated.View
          style={[
            styles.panel,
            {
              width: panelWidth,
              paddingTop: insets.top + Spacing.md,
              paddingBottom: insets.bottom + Spacing.md,
              transform: [{ translateX }],
            },
          ]}
        >
          <View style={styles.panelHeader}>
            <View style={styles.brandMark}>
              <MaterialCommunityIcons name="menu" size={22} color={Colors.textInverse} />
            </View>
            <View style={styles.brandText}>
              <Text style={styles.brandTitle}>Leon Inspection</Text>
              <Text style={styles.brandSub}>Opérations</Text>
            </View>
            <TouchableOpacity onPress={closeMenu} accessibilityRole="button" accessibilityLabel="Fermer le menu" hitSlop={8}>
              <MaterialCommunityIcons name="close" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher un module…"
            accessibilityLabel="Rechercher dans le menu"
            style={styles.searchBar}
          />

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {visibleItems.map((item) => {
              const active = pathname === item.match || pathname.startsWith(`${item.match}/`);
              return (
                <TouchableOpacity
                  key={item.slug}
                  style={[styles.item, active && styles.itemActive]}
                  onPress={() => goTo(item.href)}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                >
                  <View style={[styles.itemIcon, active && styles.itemIconActive]}>
                    <MaterialCommunityIcons
                      name={item.icon}
                      size={20}
                      color={active ? Colors.textInverse : Colors.primary}
                    />
                  </View>
                  <Text style={[styles.itemLabel, active && styles.itemLabelActive]}>{item.label}</Text>
                </TouchableOpacity>
              );
            })}
            {visibleItems.length === 0 ? (
              <Text style={styles.emptyText}>Aucun module trouvé.</Text>
            ) : null}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  overlay: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(13, 13, 43, 0.45)' },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    borderTopRightRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  searchBar: {
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  emptyText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: Spacing.base,
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { flex: 1 },
  brandTitle: { ...Typography.titleMedium, color: Colors.textPrimary },
  brandSub: { ...Typography.bodySmall, color: Colors.textSecondary },
  list: { gap: Spacing.xs, paddingBottom: Spacing.xl },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
  },
  itemActive: { backgroundColor: Colors.primarySurface },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIconActive: { backgroundColor: Colors.primary },
  itemLabel: { ...Typography.labelMedium, color: Colors.textPrimary, flex: 1 },
  itemLabelActive: { color: Colors.primary },
});
