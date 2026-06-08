import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/AppHeader';
import { Colors, Spacing, BorderRadius, Typography } from '../../utils/theme';
import { getSearchHistory } from '../../utils/storage';
import { useDrawer } from '../../context/DrawerContext';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export default function SettingsScreen() {
  const { clearHistory } = useDrawer();
  const [historyCount, setHistoryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      getSearchHistory().then((h) => setHistoryCount(h.length));
    }, [])
  );

  const handleClearHistory = () => {
    Alert.alert(
      'Clear Search History',
      `This will permanently delete ${historyCount} item${historyCount === 1 ? '' : 's'}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            setHistoryCount(0);
            Alert.alert('Done', 'Search history cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        <Text style={styles.sectionLabel}>DATA & PRIVACY</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.cardRow} onPress={handleClearHistory}>
            <View style={[styles.iconBox, styles.iconBoxDanger]}>
              <Ionicons name="trash-outline" size={20} color={Colors.error} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Clear Search History</Text>
              <Text style={styles.cardSubtitle}>
                {historyCount > 0
                  ? `Permanently delete ${historyCount} item${historyCount === 1 ? '' : 's'}`
                  : 'No search history to clear'}
              </Text>
            </View>
            <Ionicons name="warning-outline" size={20} color={Colors.error} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>ABOUT</Text>
        <View style={styles.card}>
          <View style={styles.aboutRow}>
            <View style={styles.iconBox}>
              <Ionicons name="information-circle-outline" size={20} color={Colors.primary} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>About LexiTech Dictionary</Text>
              <Text style={styles.cardSubtitle}>
                The definitive resource for modern linguistics. Fast lookups, curated definitions,
                and pronunciation playback powered by the Free Dictionary API.
              </Text>
              <Text style={styles.versionText}>Version 1.0.0</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: {
    paddingHorizontal: Spacing.containerMargin,
    paddingBottom: 40,
  },
  sectionLabel: {
    ...Typography.labelSm,
    color: Colors.primary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.stackMd,
    marginTop: 8,
    paddingLeft: 4,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    marginBottom: Spacing.stackLg,
    overflow: 'hidden',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.gutter,
    gap: 14,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.gutter,
    gap: 14,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxDanger: {
    backgroundColor: 'rgba(255, 218, 214, 0.5)',
  },
  cardText: { flex: 1 },
  cardTitle: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardSubtitle: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
  },
  versionText: {
    ...Typography.labelSm,
    color: Colors.outline,
    marginTop: 8,
  },
});
