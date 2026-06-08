import {
  TextInput,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useState, useEffect, useRef, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../../components/AppHeader';
import { SearchLoadingSkeleton } from '../../../components/LoadingSkeleton';
import { Images } from '../../../utils/images';
import { Colors, Typography, Spacing, BorderRadius } from '../../../utils/theme';
import {
  extractPhonetics,
  extractMeanings,
  fetchWordDefinition,
  parseWordEntry,
} from '../../../utils/api';
import { saveWord, unsaveWord, isWordSaved, addToHistory } from '../../../utils/storage';
import { useDrawer } from '../../../context/DrawerContext';
import { useWordSearch } from '../../../hooks/useWordSearch';

export default function WordDetailScreen() {
  const { word, data, notFound } = useLocalSearchParams();
  const { refreshHistory } = useDrawer();
  const { searchWord } = useWordSearch({ refreshHistory });

  const [wordData, setWordData] = useState(() => (data ? parseWordEntry(data) : null));
  const [loading, setLoading] = useState(!data && notFound !== 'true');
  const [fetchError, setFetchError] = useState(null);
  const [isNotFound, setIsNotFound] = useState(notFound === 'true');
  const [saved, setSaved] = useState(false);
  const [selectedAudioIndex, setSelectedAudioIndex] = useState(0);
  const [audioState, setAudioState] = useState('idle');
  const [audioError, setAudioError] = useState(false);
  const soundRef = useRef(null);

  const loadWord = useCallback(async (w) => {
    setLoading(true);
    setFetchError(null);
    setIsNotFound(false);
    try {
      const result = await fetchWordDefinition(w);
      const entry = parseWordEntry(result);
      if (!entry) {
        setIsNotFound(true);
        setWordData(null);
        return;
      }
      setWordData(entry);
      await addToHistory(w);
      await refreshHistory();
    } catch (err) {
      if (err.response?.status === 404) {
        setIsNotFound(true);
        setWordData(null);
      } else {
        setFetchError(
          err.message === 'Network Error' || !err.response
            ? 'Network error. Please check your connection and try again.'
            : 'Something went wrong loading this word.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [refreshHistory]);

  useEffect(() => {
    if (notFound === 'true') {
      setIsNotFound(true);
      setWordData(null);
      setFetchError(null);
      setLoading(false);
      return;
    }

    if (data) {
      const entry = parseWordEntry(data);
      const matchesWord =
        entry?.word && word && entry.word.toLowerCase() === String(word).toLowerCase();

      if (!entry) {
        setWordData(null);
        setFetchError(null);
        if (word) {
          setIsNotFound(false);
          setLoading(true);
          loadWord(word);
        } else {
          setIsNotFound(true);
          setLoading(false);
        }
        return;
      }

      if (!matchesWord) {
        setWordData(null);
        setIsNotFound(false);
        setFetchError(null);
        setLoading(true);
        loadWord(word);
        return;
      }

      setIsNotFound(false);
      setWordData(entry);
      setFetchError(null);
      setLoading(false);
      return;
    }

    if (word) {
      setWordData(null);
      setIsNotFound(false);
      setFetchError(null);
      loadWord(word);
    }
  }, [data, word, notFound, loadWord]);

  useEffect(() => {
    if (wordData) checkSaved();
  }, [wordData]);

  useEffect(() => () => { stopAudio(); }, []);

  const checkSaved = async () => {
    setSaved(await isWordSaved(wordData?.word || word));
  };

  const stopAudio = async () => {
    if (!soundRef.current) return;
    try {
      if (Platform.OS === 'web') {
        await soundRef.current.unloadAsync?.();
      } else {
        await soundRef.current.stopAsync?.();
        await soundRef.current.unloadAsync?.();
      }
    } catch {}
    soundRef.current = null;
    setAudioState('idle');
  };

  const handleToggleSave = async () => {
    if (!wordData) return;
    if (saved) {
      await unsaveWord(wordData.word);
      setSaved(false);
    } else {
      const phonetics = extractPhonetics(wordData);
      const meanings = extractMeanings(wordData);
      await saveWord({
        word: wordData.word,
        phonetic: phonetics.text,
        partOfSpeech: meanings[0]?.partOfSpeech || '',
        definition: meanings[0]?.definitions[0]?.definition || '',
        savedAt: new Date().toISOString(),
      });
      setSaved(true);
    }
  };

  const handlePlayAudio = async () => {
    if (!wordData) return;
    const { audioUrls } = extractPhonetics(wordData);
    if (!audioUrls.length) return;

    if (audioState === 'playing') {
      try {
        if (Platform.OS === 'web') soundRef.current?.media?.pause();
        else await soundRef.current?.pauseAsync();
        setAudioState('paused');
      } catch {
        await stopAudio();
      }
      return;
    }

    if (audioState === 'paused' && soundRef.current) {
      try {
        await soundRef.current.playAsync();
        setAudioState('playing');
        setAudioError(false);
      } catch {
        setAudioError(true);
        await stopAudio();
      }
      return;
    }

    await stopAudio();
    setAudioError(false);
    const src = audioUrls[selectedAudioIndex]?.url || audioUrls[0].url;

    try {
      if (Platform.OS === 'web') {
        const media = new window.Audio(src);
        const wrapper = {
          media,
          unloadAsync: async () => { media.pause(); media.currentTime = 0; },
          playAsync: async () => media.play(),
        };
        media.onended = () => setAudioState('idle');
        soundRef.current = wrapper;
        await wrapper.playAsync();
      } else {
        const AV = await import('expo-av');
        const { sound } = await AV.Audio.Sound.createAsync({ uri: src });
        soundRef.current = sound;
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.didJustFinish) setAudioState('idle');
        });
        await sound.playAsync();
      }
      setAudioState('playing');
    } catch {
      setAudioError(true);
      await stopAudio();
    }
  };

  const handleSynonymPress = async (syn) => {
    await stopAudio();
    await searchWord(syn);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <AppHeader showBack showHistory />
        <SearchLoadingSkeleton />
        <View style={styles.loadingFooter}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingText}>Looking up "{word}"...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isNotFound) {
    return <NotFoundScreen word={word} onSearch={searchWord} />;
  }

  if (fetchError) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <AppHeader showBack showHistory />
        <View style={styles.errorContainer}>
          <Ionicons name="cloud-offline-outline" size={56} color={Colors.outlineVariant} />
          <Text style={styles.errorTitle}>Unable to load word</Text>
          <Text style={styles.errorMessage}>{fetchError}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => loadWord(word)}>
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!wordData) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <AppHeader showBack showHistory />
        <View style={styles.errorContainer}>
          <Text style={styles.errorMessage}>No data available for this word.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const phonetics = extractPhonetics(wordData);
  const meanings = extractMeanings(wordData);
  const hasAudio = phonetics.audioUrls.length > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader showBack showHistory />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.wordRow}>
          <View style={styles.wordLeft}>
            <Text style={styles.wordTitle}>{wordData.word}</Text>
            {phonetics.text ? <Text style={styles.phonetic}>{phonetics.text}</Text> : null}
          </View>
          {hasAudio ? (
            <TouchableOpacity
              style={[styles.audioBtn, audioState === 'playing' && styles.audioBtnPlaying]}
              onPress={handlePlayAudio}
            >
              <Ionicons
                name={audioState === 'playing' ? 'pause' : audioState === 'paused' ? 'play' : 'volume-high'}
                size={28}
                color={Colors.primary}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.dialectChips}>
            {phonetics.audioUrls.map((item, idx) => (
              <TouchableOpacity
                key={item.url}
                style={[styles.dialectChip, selectedAudioIndex === idx && styles.dialectChipActive]}
                onPress={() => { setSelectedAudioIndex(idx); if (audioState !== 'idle') stopAudio(); }}
              >
                <Text style={[styles.dialectText, selectedAudioIndex === idx && styles.dialectTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={handleToggleSave} style={styles.saveBtn} hitSlop={8}>
            <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={18} color={Colors.primary} />
            <Text style={styles.saveBtnText}>{saved ? 'Saved' : 'Save Word'}</Text>
          </TouchableOpacity>
        </View>

        {meanings.map((meaning, idx) => (
          <View key={idx} style={styles.meaningCard}>
            <View style={styles.posRow}>
              <Text style={styles.partOfSpeech}>{meaning.partOfSpeech}</Text>
              <View style={styles.posLine} />
            </View>
            {meaning.definitions.map((def, dIdx) => (
              <View key={dIdx} style={styles.definitionItem}>
                <Text style={styles.defNumber}>{dIdx + 1}</Text>
                <View style={styles.defContent}>
                  <Text style={styles.defText}>{def.definition}</Text>
                  {def.example ? (
                    <View style={styles.exampleBlock}>
                      <Text style={styles.exampleText}>"{def.example}"</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            ))}
            {meaning.synonyms?.length > 0 ? (
              <View style={styles.synonymsSection}>
                <Text style={styles.synonymsLabel}>Synonyms</Text>
                <View style={styles.tagsWrap}>
                  {meaning.synonyms.slice(0, 6).map((s, i) => (
                    <TouchableOpacity key={i} style={styles.tag} onPress={() => handleSynonymPress(s)}>
                      <Text style={styles.tagText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        ))}

        {wordData.origin ? (
          <View style={styles.originCard}>
            <View style={styles.originHeader}>
              <Ionicons name="school-outline" size={18} color={Colors.primary} />
              <Text style={styles.originTitle}>ORIGIN</Text>
            </View>
            <Text style={styles.originText}>{wordData.origin}</Text>
          </View>
        ) : null}

        {audioError ? (
          <View style={styles.audioErrorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color={Colors.error} />
            <Text style={styles.audioErrorText}>Audio not available for this pronunciation</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function NotFoundScreen({ word, onSearch }) {
  const [retryWord, setRetryWord] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRetry = async () => {
    const w = retryWord.trim() || word;
    if (!w) return;
    setLoading(true);
    await onSearch(w);
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader showHistory />
      <ScrollView contentContainerStyle={styles.notFoundContainer}>
        <View style={styles.notFoundIllustration}>
          <Image source={Images.wordNotFound} style={styles.notFoundImage} resizeMode="cover" />
          <View style={styles.notFoundBadge}>
            <Text style={styles.notFoundBadgeText}>Search query...</Text>
          </View>
        </View>
        <Text style={styles.notFoundTitle}>Oops! Word not found</Text>
        <Text style={styles.notFoundSubtitle}>
          We couldn't find the word you're looking for. Please check the spelling or try searching for another word.
        </Text>
        <View style={styles.retryInputBox}>
          <Ionicons name="search" size={20} color={Colors.primary} style={{ marginRight: 10 }} />
          <TextInput
            style={styles.retryInput}
            placeholder="Try searching again..."
            placeholderTextColor={Colors.outline}
            value={retryWord}
            onChangeText={setRetryWord}
            onSubmitEditing={handleRetry}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <TouchableOpacity style={styles.tryAgainBtn} onPress={handleRetry} disabled={loading}>
          {loading ? <ActivityIndicator color={Colors.onPrimary} /> : <Text style={styles.tryAgainText}>Try Again</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: { paddingHorizontal: Spacing.containerMargin, paddingBottom: 40, paddingTop: 8 },
  loadingFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 20 },
  loadingText: { ...Typography.bodyMd, color: Colors.onSurfaceVariant },
  wordRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 },
  wordLeft: { flex: 1, marginRight: 16 },
  wordTitle: { ...Typography.displayWord, color: Colors.onSurface },
  phonetic: { ...Typography.pronunciation, color: Colors.outline, marginTop: 4 },
  audioBtn: {
    width: 56, height: 56, borderRadius: BorderRadius.full,
    backgroundColor: Colors.secondaryContainer, alignItems: 'center', justifyContent: 'center',
  },
  audioBtnPlaying: { backgroundColor: Colors.primaryFixed },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  dialectChips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', flex: 1 },
  dialectChip: { backgroundColor: Colors.secondaryContainer, paddingHorizontal: 12, paddingVertical: 5, borderRadius: BorderRadius.full },
  dialectChipActive: { backgroundColor: Colors.primaryFixed },
  dialectText: { ...Typography.labelSm, color: Colors.onSecondaryContainer, fontSize: 12 },
  dialectTextActive: { color: Colors.primary, fontWeight: '600' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  saveBtnText: { ...Typography.labelSm, color: Colors.primary, fontSize: 14 },
  meaningCard: {
    backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.xl,
    padding: 16, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  posRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  partOfSpeech: { ...Typography.headlineMd, color: Colors.primary, fontStyle: 'italic' },
  posLine: { flex: 1, height: 1, backgroundColor: Colors.outlineVariant },
  definitionItem: { flexDirection: 'row', marginBottom: 14, gap: 10 },
  defNumber: { fontWeight: '700', fontSize: 17, color: Colors.outline, minWidth: 18, lineHeight: 28 },
  defContent: { flex: 1 },
  defText: { ...Typography.bodyLg, color: Colors.onSurface },
  exampleBlock: { borderLeftWidth: 2, borderLeftColor: Colors.secondaryContainer, paddingLeft: 10, marginTop: 8 },
  exampleText: { ...Typography.bodyMd, color: Colors.onSurfaceVariant, fontStyle: 'italic' },
  synonymsSection: { marginTop: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.outlineVariant },
  synonymsLabel: { ...Typography.labelSm, color: Colors.outline, marginBottom: 8 },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: Colors.surfaceContainer, paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.lg },
  tagText: { ...Typography.labelSm, color: Colors.onSurface, fontSize: 14 },
  originCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.xl, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  originHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  originTitle: { fontWeight: '700', fontSize: 12, color: Colors.primary, letterSpacing: 1 },
  originText: { ...Typography.bodyMd, color: Colors.onSurfaceVariant, lineHeight: 22 },
  audioErrorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.errorContainer, borderRadius: BorderRadius.DEFAULT, padding: 12,
  },
  audioErrorText: { ...Typography.labelSm, color: Colors.error },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 12 },
  errorTitle: { ...Typography.headlineMd, color: Colors.onSurface },
  errorMessage: { ...Typography.bodyMd, color: Colors.onSurfaceVariant, textAlign: 'center' },
  retryBtn: { marginTop: 8, backgroundColor: Colors.primary, paddingHorizontal: 28, paddingVertical: 14, borderRadius: BorderRadius.lg },
  retryBtnText: { ...Typography.headlineMd, color: Colors.onPrimary, fontSize: 16 },
  notFoundContainer: { paddingHorizontal: Spacing.containerMargin, paddingTop: 20, paddingBottom: 40, alignItems: 'center' },
  notFoundIllustration: {
    width: '100%', maxWidth: 320, aspectRatio: 1,
    backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.xl,
    overflow: 'hidden', marginBottom: 28, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  notFoundImage: { width: '100%', height: '100%' },
  notFoundBadge: {
    position: 'absolute', top: 16, left: 16, backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: BorderRadius.full,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  notFoundBadgeText: { ...Typography.labelSm, color: Colors.outline },
  notFoundTitle: { ...Typography.displayWordMobile, color: Colors.onSurface, textAlign: 'center', marginBottom: 12 },
  notFoundSubtitle: { ...Typography.bodyMd, color: Colors.onSurfaceVariant, textAlign: 'center', lineHeight: 24, marginBottom: 28, maxWidth: 320 },
  retryInputBox: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.lg,
    borderWidth: 2, borderColor: Colors.primary, paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10, marginBottom: 14,
  },
  retryInput: { flex: 1, ...Typography.bodyMd, color: Colors.onSurface, padding: 0 },
  tryAgainBtn: { width: '100%', backgroundColor: Colors.primary, borderRadius: BorderRadius.lg, paddingVertical: 16, alignItems: 'center' },
  tryAgainText: { ...Typography.headlineMd, color: Colors.onPrimary },
});
