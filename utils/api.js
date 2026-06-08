import axios from 'axios';

const BASE_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en';

/** API error envelope, e.g. { title, message, resolution } on 404 */
export const isNotFoundResponse = (data) => {
  if (!data) return true;
  if (Array.isArray(data)) return data.length === 0;
  if (typeof data === 'object' && data.title && data.message) return true;
  if (typeof data === 'object' && !data.word && !data.meanings) return true;
  return false;
};

export const isValidWordEntry = (entry) =>
  Boolean(entry && typeof entry === 'object' && entry.word && Array.isArray(entry.meanings));

export const fetchWordDefinition = async (word) => {
  const trimmed = word.trim().toLowerCase();
  try {
    const response = await axios.get(`${BASE_URL}/${encodeURIComponent(trimmed)}`);
    const data = response.data;

    if (isNotFoundResponse(data)) {
      const err = new Error(data?.message || 'Word not found');
      err.response = { status: 404, data };
      throw err;
    }

    return data;
  } catch (err) {
    if (err.response?.status === 404) throw err;
    if (err.response?.data && isNotFoundResponse(err.response.data)) {
      const notFoundErr = new Error(err.response.data.message || 'Word not found');
      notFoundErr.response = { status: 404, data: err.response.data };
      throw notFoundErr;
    }
    throw err;
  }
};

export const parseWordEntry = (data) => {
  if (!data) return null;
  try {
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    if (isNotFoundResponse(parsed)) return null;
    const entry = Array.isArray(parsed) ? parsed[0] : parsed;
    return isValidWordEntry(entry) ? entry : null;
  } catch {
    return null;
  }
};

export const getAudioLabel = (url, index) => {
  const lower = (url || '').toLowerCase();
  if (lower.includes('-uk') || lower.includes('/uk/')) return 'UK';
  if (lower.includes('-us') || lower.includes('/us/')) return 'US';
  if (lower.includes('gb')) return 'UK';
  if (lower.includes('au')) return 'AU';
  return index === 0 ? 'EN' : `Alt ${index + 1}`;
};

export const extractPhonetics = (entry) => {
  if (!entry) return { text: null, audioUrls: [] };

  let text = entry.phonetic || null;
  if (!text && entry.phonetics) {
    const found = entry.phonetics.find((p) => p.text);
    if (found) text = found.text;
  }

  const audioUrls = (entry.phonetics || [])
    .filter((p) => p.audio && p.audio.trim() !== '')
    .map((p, index) => {
      const url = p.audio.startsWith('//') ? `https:${p.audio}` : p.audio;
      return {
        url,
        label: getAudioLabel(url, index),
      };
    });

  const unique = [];
  const seen = new Set();
  audioUrls.forEach((item) => {
    if (!seen.has(item.url)) {
      seen.add(item.url);
      unique.push(item);
    }
  });

  return { text, audioUrls: unique };
};

export const extractMeanings = (entry) => {
  if (!entry || !entry.meanings) return [];
  return entry.meanings.map((m) => ({
    partOfSpeech: m.partOfSpeech,
    definitions: (m.definitions || []).map((d) => ({
      definition: d.definition,
      example: d.example || null,
      synonyms: d.synonyms || [],
      antonyms: d.antonyms || [],
    })),
    synonyms: m.synonyms || [],
    antonyms: m.antonyms || [],
  }));
};
