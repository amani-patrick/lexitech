import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = 'lexitech_search_history';
const SAVED_WORDS_KEY = 'lexitech_saved_words';

export const getSearchHistory = async () => {
  try {
    const json = await AsyncStorage.getItem(HISTORY_KEY);
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
};

export const addToHistory = async (word) => {
  try {
    const history = await getSearchHistory();
    const filtered = history.filter((w) => w.toLowerCase() !== word.toLowerCase());
    const updated = [word, ...filtered].slice(0, 50);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
};

export const clearSearchHistory = async () => {
  try {
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([]));
  } catch {}
};

export const getSavedWords = async () => {
  try {
    const json = await AsyncStorage.getItem(SAVED_WORDS_KEY);
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
};

export const saveWord = async (wordData) => {
  try {
    const saved = await getSavedWords();
    const exists = saved.find((w) => w.word.toLowerCase() === wordData.word.toLowerCase());
    if (exists) return saved;
    const updated = [wordData, ...saved];
    await AsyncStorage.setItem(SAVED_WORDS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
};

export const unsaveWord = async (word) => {
  try {
    const saved = await getSavedWords();
    const updated = saved.filter((w) => w.word.toLowerCase() !== word.toLowerCase());
    await AsyncStorage.setItem(SAVED_WORDS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
};

export const isWordSaved = async (word) => {
  try {
    const saved = await getSavedWords();
    return saved.some((w) => w.word.toLowerCase() === word.toLowerCase());
  } catch {
    return false;
  }
};
