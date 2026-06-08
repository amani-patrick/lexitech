import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../utils/theme';
import { useDrawer } from '../context/DrawerContext';

export default function AppHeader({
  showMenu = true,
  showBack = false,
  showHistory = true,
  onBack,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { toggleDrawer } = useDrawer();

  const handleBack = () => {
    if (onBack) onBack();
    else router.back();
  };

  const handleHistory = () => {
    if (pathname.includes('/history')) return;
    router.push('/history');
  };

  return (
    <View style={styles.header}>
      <View style={styles.left}>
        {showBack ? (
          <TouchableOpacity onPress={handleBack} style={styles.iconBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={Colors.primary} />
          </TouchableOpacity>
        ) : showMenu ? (
          <TouchableOpacity onPress={toggleDrawer} style={styles.iconBtn} hitSlop={8}>
            <Ionicons name="menu" size={26} color={Colors.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconSpacer} />
        )}
        <Text style={styles.title}>LexiTech</Text>
      </View>

      {showHistory ? (
        <TouchableOpacity onPress={handleHistory} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="time-outline" size={24} color={Colors.primary} />
        </TouchableOpacity>
      ) : (
        <View style={styles.iconSpacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.containerMargin,
    height: 64,
    backgroundColor: Colors.surface,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    ...Typography.displayWordMobile,
    color: Colors.primary,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 999,
  },
  iconSpacer: {
    width: 40,
  },
});
