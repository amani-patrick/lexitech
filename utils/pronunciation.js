import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

let player = null;
let webAudio = null;
let statusSubscription = null;
let audioModeReady = false;

async function ensureAudioMode() {
  if (audioModeReady || Platform.OS === 'web') return;
  try {
    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'mixWithOthers',
    });
    audioModeReady = true;
  } catch {
    // Non-fatal — playback can still work without custom audio mode.
  }
}

function detachStatusListener() {
  statusSubscription?.remove?.();
  statusSubscription = null;
}

function waitUntilLoaded(nativePlayer, timeoutMs = 20000) {
  if (nativePlayer.isLoaded) return Promise.resolve();

  return new Promise((resolve, reject) => {
    let sub;
    const timer = setTimeout(() => {
      sub?.remove();
      reject(new Error('Audio load timeout'));
    }, timeoutMs);

    sub = nativePlayer.addListener('playbackStatusUpdate', (status) => {
      if (status.isLoaded) {
        clearTimeout(timer);
        sub.remove();
        resolve();
      }
    });
  });
}

async function playWeb(url, { onFinish, onError } = {}) {
  const media = new window.Audio(url);
  webAudio = media;
  media.onended = () => {
    webAudio = null;
    onFinish?.();
  };
  media.onerror = () => {
    webAudio = null;
    onError?.(new Error('Web audio playback failed'));
  };
  await media.play();
  return media;
}

export function isPronunciationPlaying() {
  if (Platform.OS === 'web') return Boolean(webAudio && !webAudio.paused);
  return Boolean(player?.playing);
}

export async function stopPronunciation() {
  detachStatusListener();

  if (Platform.OS === 'web') {
    if (webAudio) {
      webAudio.pause();
      webAudio.currentTime = 0;
      webAudio = null;
    }
    return;
  }

  if (!player) return;
  try {
    player.pause();
    player.remove();
  } catch {}
  player = null;
}

export async function pausePronunciation() {
  if (Platform.OS === 'web') {
    webAudio?.pause();
    return;
  }
  player?.pause();
}

export async function resumePronunciation() {
  if (Platform.OS === 'web') {
    if (!webAudio) return false;
    if (webAudio.ended) webAudio.currentTime = 0;
    await webAudio.play();
    return true;
  }

  if (!player) return false;

  if (player.duration > 0 && player.currentTime >= player.duration - 0.05) {
    await player.seekTo(0);
  }

  player.play();
  return true;
}

export async function playPronunciation(url, { onFinish, onError } = {}) {
  await stopPronunciation();

  if (Platform.OS === 'web') {
    try {
      return await playWeb(url, { onFinish, onError });
    } catch (err) {
      onError?.(err);
      await stopPronunciation();
      throw err;
    }
  }

  await ensureAudioMode();

  player = createAudioPlayer(url, { downloadFirst: true });

  statusSubscription = player.addListener('playbackStatusUpdate', (status) => {
    if (status.didJustFinish) {
      onFinish?.();
    }
  });

  try {
    await waitUntilLoaded(player);
    player.play();
    return player;
  } catch (err) {
    onError?.(err);
    await stopPronunciation();
    throw err;
  }
}
