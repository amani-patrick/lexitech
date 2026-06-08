import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ImageBackground,
} from 'react-native';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/AppHeader';
import { HistoryLoadingSkeleton } from '../../components/LoadingSkeleton';
import { Colors, Typography, Spacing, BorderRadius } from '../../utils/theme';
import { Images } from '../../utils/images';
import { getSearchHistory } from '../../utils/storage';
import { useDrawer } from '../../context/DrawerContext';
import { useWordSearch } from '../../hooks/useWordSearch';

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchingWord, setSearchingWord] = useState(null);
  const [listError, setListError] = useState(null);
  const { refreshHistory, clearHistory } = useDrawer();
  const { searchWord } = useWordSearch({ refreshHistory });

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    setLoading(true);
    setListError(null);
    try {
      const h = await getSearchHistory();
      setHistory(h);
    } catch {
      setListError('Could not load search history.');
    } finally {
      setLoading(false);
    }
  };

  const handleWordPress = async (word) => {
    setSearchingWord(word);
    setListError(null);
    const result = await searchWord(word);
    if (result?.error) setListError(result.error);
    setSearchingWord(null);
  };

  const handleClearHistory = () => {
    Alert.alert('Clear History', 'Are you sure you want to clear all search history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await clearHistory();
          setHistory([]);
        },
      },
    ]);
  };

  const renderItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => handleWordPress(item)}
      disabled={searchingWord === item}
    >
      <View style={styles.historyIcon}>
        <Ionicons name="time-outline" size={18} color={Colors.primary} />
      </View>
      <Text style={styles.historyWord}>{item}</Text>
      {searchingWord === item ? (
        <ActivityIndicator size="small" color={Colors.primary} />
      ) : (
        <Ionicons name="chevron-forward" size={18} color={Colors.outline} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader />

      <View style={styles.titleRow}>
        <Text style={styles.pageTitle}>Search History</Text>
        {history.length > 0 && <Text style={styles.countBadge}>{history.length}</Text>}
        <TouchableOpacity
          style={styles.clearBtn}
          onPress={handleClearHistory}
          disabled={history.length === 0}
          hitSlop={8}
        >
          <Ionicons
            name="trash-outline"
            size={22}
            color={history.length === 0 ? Colors.outlineVariant : Colors.error}
          />
        </TouchableOpacity>
      </View>

      {listError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={Colors.error} />
          <Text style={styles.errorText}>{listError}</Text>
          <TouchableOpacity onPress={loadHistory}>
            <Text style={styles.retryLink}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {loading ? (
        <HistoryLoadingSkeleton />
      ) : history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="time-outline" size={56} color={Colors.outlineVariant} />
          <Text style={styles.emptyTitle}>No search history</Text>
          <Text style={styles.emptySubtitle}>Words you search for will appear here and in the drawer menu</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, idx) => `${item}-${idx}`}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListFooterComponent={() => (
            <ImageBackground source={Images.historyInsight} style={styles.insightCard} imageStyle={styles.insightImage}>
              <View style={styles.insightOverlay}>
                <Text style={styles.insightLabel}>DAILY INSIGHT</Text>
                <Text style={styles.insightTitle}>Technology Trends</Text>
              </View>
            </ImageBackground>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.containerMargin,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 10,
  },
  pageTitle: {
    ...Typography.displayWordMobile,
    color: Colors.onSurface,
    flex: 1,
  },
  countBadge: {
    backgroundColor: Colors.primaryFixed,
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 13,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  clearBtn: { padding: 4 },
  listContent: {
    paddingHorizontal: Spacing.containerMargin,
    paddingBottom: 32,
    backgroundColor: Colors.surfaceContainerLowest,
    marginHorizontal: Spacing.containerMargin,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  historyIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyWord: {
    flex: 1,
    fontWeight: '500',
    fontSize: 16,
    color: Colors.onSurface,
  },
  separator: { height: 1, backgroundColor: Colors.outlineVariant },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingBottom: 60,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontWeight: '600',
    fontSize: 20,
    color: Colors.onSurface,
  },
  emptySubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: Spacing.containerMargin,
    marginBottom: 12,
    backgroundColor: Colors.errorContainer,
    borderRadius: BorderRadius.DEFAULT,
    padding: 12,
  },
  errorText: {
    ...Typography.labelSm,
    color: Colors.error,
    flex: 1,
  },
  retryLink: {
    ...Typography.labelSm,
    color: Colors.primary,
    fontWeight: '600',
  },
  insightCard: {
    marginTop: 16,
    height: 120,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  insightImage: { borderRadius: BorderRadius.xl },
  insightOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  insightLabel: {
    ...Typography.labelSm,
    color: Colors.primaryFixed,
    letterSpacing: 1,
    marginBottom: 4,
  },
  insightTitle: {
    ...Typography.headlineMd,
    color: Colors.onPrimary,
    fontSize: 18,
  },
});
