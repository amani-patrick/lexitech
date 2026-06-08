import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppHeader from '../../components/AppHeader';
import { Colors, Typography, Spacing, BorderRadius, InputStyles } from '../../utils/theme';
import { useDrawer } from '../../context/DrawerContext';
import { useWordSearch } from '../../hooks/useWordSearch';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const { history, refreshHistory } = useDrawer();
  const recentSearches = history.slice(0, 6);
  const { searchWord, loading, error, clearError } = useWordSearch({ refreshHistory });

  useFocusEffect(
    useCallback(() => {
      refreshHistory();
    }, [refreshHistory])
  );

  const handleSearch = async (searchWordInput) => {
    const result = await searchWord(searchWordInput || query);
    if (result?.ok) setQuery('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>LexiTech Dictionary</Text>
          <Text style={styles.heroSubtitle}>The definitive resource for modern linguistics.</Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={[styles.searchBox, (isFocused || query.length > 0) && styles.searchBoxFocused]}>
            <Ionicons
              name="search"
              size={20}
              color={isFocused || query.length > 0 ? Colors.primary : Colors.outline}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for a word..."
              placeholderTextColor={Colors.outline}
              value={query}
              onChangeText={(t) => {
                setQuery(t);
                clearError();
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onSubmitEditing={() => handleSearch()}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              underlineColorAndroid="transparent"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close" size={20} color={Colors.outline} />
              </TouchableOpacity>
            )}
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        {query.length > 0 && (
          <TouchableOpacity style={styles.searchButton} onPress={() => handleSearch()} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={Colors.onPrimary} size="small" />
            ) : (
              <Text style={styles.searchButtonText}>Search</Text>
            )}
          </TouchableOpacity>
        )}

        {recentSearches.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.recentLabel}>RECENT SEARCHES</Text>
            <View style={styles.chipsRow}>
              {recentSearches.map((word) => (
                <TouchableOpacity
                  key={word}
                  style={styles.chip}
                  onPress={() => handleSearch(word)}
                  disabled={loading}
                >
                  <Ionicons name="time-outline" size={16} color={Colors.onSecondaryContainer} />
                  <Text style={styles.chipText}>{word}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.featureGrid}>
          <View style={styles.featureRow}>
            <View style={[styles.featureCard, styles.featureCardSm]}>
              <Ionicons name="book-outline" size={32} color={Colors.outlineVariant} />
            </View>
            <View style={[styles.featureCard, styles.featureCardSm]}>
              <Ionicons name="language-outline" size={32} color={Colors.outlineVariant} />
            </View>
          </View>
          <View style={[styles.featureCard, styles.featureCardWide]}>
            <Ionicons name="bar-chart-outline" size={32} color={Colors.outlineVariant} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: {
    paddingHorizontal: Spacing.containerMargin,
    paddingBottom: 32,
    paddingTop: 8,
  },
  hero: {
    paddingTop: 24,
    paddingBottom: 32,
    alignItems: 'center',
  },
  heroTitle: {
    ...Typography.displayWord,
    color: Colors.onSurface,
    textAlign: 'center',
    marginBottom: Spacing.stackSm,
  },
  heroSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  searchContainer: { marginBottom: Spacing.stackMd },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
  },
  searchBoxFocused: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  searchIcon: { marginRight: 10 },
  searchInput: {
    flex: 1,
    ...Typography.bodyLg,
    ...InputStyles.flat,
    color: Colors.onSurface,
    padding: 0,
    margin: 0,
    minHeight: Platform.OS === 'web' ? 24 : undefined,
  },
  errorText: {
    ...Typography.labelSm,
    color: Colors.error,
    marginTop: 6,
    marginLeft: 4,
  },
  searchButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: Spacing.stackLg,
  },
  searchButtonText: {
    ...Typography.headlineMd,
    color: Colors.onPrimary,
    fontSize: 17,
  },
  recentSection: { marginBottom: 28 },
  recentLabel: {
    ...Typography.labelSm,
    color: Colors.outline,
    marginBottom: Spacing.stackMd,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.stackMd },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.secondaryContainer,
    paddingHorizontal: Spacing.gutter,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  chipText: {
    ...Typography.labelSm,
    color: Colors.onSecondaryContainer,
    fontSize: 14,
  },
  featureGrid: { marginTop: 40, gap: 12, opacity: 0.4 },
  featureRow: { flexDirection: 'row', gap: 12 },
  featureCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCardSm: { flex: 1, height: 128 },
  featureCardWide: { width: '100%', height: 96 },
});
