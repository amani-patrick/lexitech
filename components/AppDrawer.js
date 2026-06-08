import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { useDrawer } from '../context/DrawerContext';
import { useWordSearch } from '../hooks/useWordSearch';

const DRAWER_WIDTH = 320;

const NAV_ITEMS = [
  { label: 'Home', icon: 'home', route: '/', match: (p) => !p.includes('/history') && !p.includes('/saved') && !p.includes('/settings') && !p.includes('/word/') },
  { label: 'History', icon: 'time-outline', route: '/history', match: (p) => p.includes('/history') },
  { label: 'Saved Words', icon: 'bookmark-outline', route: '/saved', match: (p) => p.includes('/saved') },
  { label: 'Settings', icon: 'settings-outline', route: '/settings', match: (p) => p.includes('/settings') },
];

export default function AppDrawer() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const { isOpen, closeDrawer, history, refreshHistory } = useDrawer();
  const { searchWord, loading: searching, error } = useWordSearch({ refreshHistory });
  const [activeWord, setActiveWord] = useState(null);
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: -DRAWER_WIDTH, duration: 250, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [isOpen, slideAnim, fadeAnim]);

  const navigate = (route) => {
    closeDrawer();
    router.push(route);
  };

  const handleHistoryWord = async (word) => {
    setActiveWord(word);
    await searchWord(word, { closeDrawer });
    setActiveWord(null);
  };

  return (
    <Modal visible={isOpen} transparent animationType="none" onRequestClose={closeDrawer}>
      <View style={styles.root}>
        <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeDrawer} />
        </Animated.View>

        <Animated.View
          style={[
            styles.drawer,
            {
              paddingTop: insets.top + Spacing.stackLg,
              paddingBottom: insets.bottom + Spacing.stackLg,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.drawerHeader}>
            <Text style={styles.drawerTitle}>LexiTech Dictionary</Text>
            <Text style={styles.drawerSubtitle}>Search History</Text>
          </View>

          <View style={styles.navSection}>
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <TouchableOpacity
                  key={item.route}
                  style={[styles.navItem, active && styles.navItemActive]}
                  onPress={() => navigate(item.route)}
                >
                  <Ionicons
                    name={active ? item.icon.replace('-outline', '') : item.icon}
                    size={20}
                    color={active ? Colors.onSecondaryContainer : Colors.onSurfaceVariant}
                  />
                  <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.divider} />

          <ScrollView style={styles.historyScroll} showsVerticalScrollIndicator={false}>
            {history.length === 0 ? (
              <View style={styles.emptyHistory}>
                <Ionicons name="time-outline" size={32} color={Colors.outlineVariant} />
                <Text style={styles.emptyHistoryText}>No searches yet</Text>
              </View>
            ) : (
              history.map((word, idx) => (
                <TouchableOpacity
                  key={`${word}-${idx}`}
                  style={styles.historyItem}
                  onPress={() => handleHistoryWord(word)}
                  disabled={searching}
                >
                  <Ionicons name="time-outline" size={20} color={Colors.onSurfaceVariant} />
                  <Text style={styles.historyWord}>{word}</Text>
                  {activeWord === word ? (
                    <ActivityIndicator size="small" color={Colors.primary} />
                  ) : (
                    <Ionicons name="chevron-forward" size={16} color={Colors.outline} />
                  )}
                </TouchableOpacity>
              ))
            )}
          </ScrollView>

          <View style={styles.versionFooter}>
            <Text style={styles.versionLabel}>v1.0</Text>
          </View>

          {error ? <Text style={styles.drawerError}>{error}</Text> : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26, 27, 30, 0.2)',
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: Colors.surfaceContainer,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  drawerHeader: {
    paddingHorizontal: Spacing.gutter,
    marginBottom: Spacing.stackLg,
  },
  drawerTitle: {
    ...Typography.headlineMd,
    color: Colors.primary,
    marginBottom: 4,
  },
  drawerSubtitle: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  navSection: {
    paddingHorizontal: Spacing.base,
    gap: 4,
    marginBottom: Spacing.stackMd,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.stackMd,
    paddingHorizontal: Spacing.gutter,
    paddingVertical: Spacing.base,
    borderRadius: BorderRadius.lg,
    marginHorizontal: 4,
  },
  navItemActive: {
    backgroundColor: Colors.secondaryContainer,
    opacity: 0.9,
  },
  navLabel: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    fontSize: 14,
  },
  navLabelActive: {
    color: Colors.onSecondaryContainer,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.outlineVariant,
    marginHorizontal: Spacing.gutter,
    marginBottom: Spacing.stackMd,
  },
  historyScroll: {
    flex: 1,
    paddingHorizontal: Spacing.base,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.stackMd,
    paddingHorizontal: Spacing.gutter,
    paddingVertical: Spacing.base,
    borderRadius: BorderRadius.lg,
  },
  historyWord: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    flex: 1,
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptyHistoryText: {
    ...Typography.labelSm,
    color: Colors.outline,
  },
  drawerError: {
    ...Typography.labelSm,
    color: Colors.error,
    paddingHorizontal: Spacing.gutter,
    paddingTop: 8,
  },
  versionFooter: {
    paddingHorizontal: Spacing.gutter,
    paddingVertical: Spacing.base,
    marginTop: Spacing.stackMd,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  versionLabel: {
    ...Typography.labelSm,
    color: Colors.outline,
    textAlign: 'center',
  },
});
