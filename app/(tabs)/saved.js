import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ImageBackground,
} from 'react-native';
import { useState, useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/AppHeader';
import { Colors, Typography, Spacing, BorderRadius } from '../../utils/theme';
import { Images } from '../../utils/images';
import { getSavedWords, unsaveWord } from '../../utils/storage';
import { useWordSearch } from '../../hooks/useWordSearch';
import { useDrawer } from '../../context/DrawerContext';

export default function SavedScreen() {
  const [savedWords, setSavedWords] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [navigating, setNavigating] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const router = useRouter();
  const { refreshHistory } = useDrawer();
  const { searchWord } = useWordSearch({ refreshHistory });

  useFocusEffect(
    useCallback(() => {
      loadSaved();
    }, [])
  );

  const sortWords = (list, asc) =>
    [...list].sort((a, b) =>
      asc ? a.word.localeCompare(b.word) : b.word.localeCompare(a.word)
    );

  const loadSaved = async () => {
    setLoading(true);
    const saved = await getSavedWords();
    setSavedWords(saved);
    setFiltered(sortWords(saved, sortAsc));
    setLoading(false);
  };

  const applyFilter = (text, list, asc) => {
    const base = text.trim()
      ? list.filter((w) => w.word.toLowerCase().includes(text.toLowerCase()))
      : list;
    return sortWords(base, asc);
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    setFiltered(applyFilter(text, savedWords, sortAsc));
  };

  const toggleSort = () => {
    const next = !sortAsc;
    setSortAsc(next);
    setFiltered(applyFilter(searchQuery, savedWords, next));
  };

  const handleUnsave = async (word) => {
    const updated = await unsaveWord(word);
    setSavedWords(updated);
    setFiltered(applyFilter(searchQuery, updated, sortAsc));
  };

  const handleWordPress = async (wordData) => {
    setNavigating(wordData.word);
    await searchWord(wordData.word);
    setNavigating(null);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleWordPress(item)}
      disabled={navigating === item.word}
    >
      <View style={styles.cardTop}>
        <View style={styles.cardLeft}>
          <Text style={styles.cardWord}>{item.word}</Text>
          {item.partOfSpeech ? (
            <Text style={styles.cardPos}>{item.partOfSpeech.toUpperCase()}</Text>
          ) : null}
        </View>
        <TouchableOpacity onPress={() => handleUnsave(item.word)} hitSlop={8}>
          <Ionicons name="bookmark" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>
      {item.definition ? (
        <Text style={styles.cardDef} numberOfLines={2}>
          {item.definition}
        </Text>
      ) : null}
      {item.phonetic ? (
        <View style={styles.phoneticChip}>
          <Text style={styles.phoneticText}>{item.phonetic}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );

  const Footer = () => (
    <View style={styles.footer}>
      <View style={styles.promoRow}>
        <ImageBackground source={Images.dailyLearning} style={styles.promoDailyCard} imageStyle={styles.promoDailyImage}>
          <View style={styles.promoDailyOverlay}>
            <Text style={styles.promoDailyLabel}>Daily Learning</Text>
          </View>
        </ImageBackground>
        <View style={styles.promoExpandCard}>
          <Ionicons name="book-outline" size={28} color={Colors.onPrimary} />
          <Text style={styles.promoExpandTitle}>Expand Your Mind</Text>
          <Text style={styles.promoExpandSub}>
            You've saved {savedWords.length} word{savedWords.length === 1 ? '' : 's'}.
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.reviewBtn}>
        <Ionicons name="help-circle-outline" size={20} color={Colors.onTertiary} />
        <Text style={styles.reviewBtnText}>Review Now</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader />
      <Text style={styles.pageTitle}>Saved Words</Text>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Colors.outline} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search your bookmarks..."
            placeholderTextColor={Colors.outline}
            value={searchQuery}
            onChangeText={handleSearch}
            autoCapitalize="none"
          />
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={toggleSort}>
          <Ionicons name="filter-outline" size={20} color={Colors.onSurfaceVariant} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bookmark-outline" size={56} color={Colors.outlineVariant} />
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'No matches found' : 'No saved words yet'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? 'Try a different search term'
              : 'Save words from search results to access them here'}
          </Text>
          {!searchQuery && (
            <TouchableOpacity style={styles.goSearchBtn} onPress={() => router.push('/')}>
              <Text style={styles.goSearchText}>Search a word</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.word}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={Footer}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  pageTitle: {
    ...Typography.displayWordMobile,
    color: Colors.onSurface,
    paddingHorizontal: Spacing.containerMargin,
    marginBottom: 16,
    marginTop: 8,
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.containerMargin,
    gap: 10,
    marginBottom: 16,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.DEFAULT,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyMd,
    color: Colors.onSurface,
    fontSize: 15,
    padding: 0,
  },
  filterBtn: {
    width: 44,
    height: 44,
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: BorderRadius.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  listContent: {
    paddingHorizontal: Spacing.containerMargin,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardLeft: { flex: 1, marginRight: 12 },
  cardWord: { fontWeight: '700', fontSize: 18, color: Colors.onSurface, marginBottom: 3 },
  cardPos: { fontWeight: '600', fontSize: 12, color: Colors.primary, letterSpacing: 0.5 },
  cardDef: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  phoneticChip: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.secondaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  phoneticText: { fontSize: 13, color: Colors.onSecondaryContainer },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingBottom: 60,
    paddingHorizontal: 24,
  },
  emptyTitle: { fontWeight: '600', fontSize: 20, color: Colors.onSurface },
  emptySubtitle: { ...Typography.bodyMd, color: Colors.onSurfaceVariant, textAlign: 'center' },
  goSearchBtn: {
    marginTop: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: BorderRadius.full,
  },
  goSearchText: { fontWeight: '600', fontSize: 15, color: Colors.onPrimary },
  footer: { marginTop: 8, gap: 10 },
  promoRow: { flexDirection: 'row', gap: 10 },
  promoDailyCard: {
    flex: 1,
    height: 120,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  promoDailyImage: { borderRadius: BorderRadius.lg },
  promoDailyOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 14,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  promoDailyLabel: { fontWeight: '600', fontSize: 14, color: Colors.surfaceContainerLowest },
  promoExpandCard: {
    flex: 1,
    height: 120,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: 14,
    justifyContent: 'space-between',
  },
  promoExpandTitle: { fontWeight: '700', fontSize: 15, color: Colors.onPrimary },
  promoExpandSub: { fontSize: 12, color: Colors.primaryFixed },
  reviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.tertiaryContainer,
    borderRadius: BorderRadius.lg,
    paddingVertical: 16,
  },
  reviewBtnText: { fontWeight: '700', fontSize: 16, color: Colors.onTertiary },
});
