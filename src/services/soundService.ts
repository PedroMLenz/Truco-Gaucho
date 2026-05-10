import { Audio } from 'expo-av';
import { TrucoLevel } from '../engine/types';

// ─── Música de fundo ─────────────────────────────────────────────────────────

const MUSIC_VOLUME = 0.22;   // bem mais baixo que os SFX (SFX fica em 1.0)
let musicSound: Audio.Sound | null = null;
let musicEnabled = false;

export async function startMusic(): Promise<void> {
  if (musicSound) return;
  musicEnabled = true;
  try {
    // Garante modo de áudio configurado independente de initSounds ter rodado
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
    const { sound } = await Audio.Sound.createAsync(
      require('../assets/audio/music.m4a'),
      { isLooping: true, volume: MUSIC_VOLUME, shouldPlay: false }
    );
    musicSound = sound;
    await sound.playAsync();   // explícito — shouldPlay: true não é confiável em todos os devices
  } catch (e) {
    console.error('[sound] music load failed:', e);
    musicSound = null;
  }
}

export async function stopMusic(): Promise<void> {
  musicEnabled = false;
  if (!musicSound) return;
  try {
    await musicSound.stopAsync();
    await musicSound.unloadAsync();
  } catch (e) {
    console.warn('[sound] music stop failed:', e);
  } finally {
    musicSound = null;
  }
}

export async function pauseMusic(): Promise<void> {
  try { await musicSound?.pauseAsync(); } catch {}
}

export async function resumeMusic(): Promise<void> {
  if (!musicEnabled || !musicSound) return;
  try { await musicSound.playAsync(); } catch {}
}

export type SoundKey =
  | 'card_play'
  | 'truco' | 'retruco' | 'vale_quatro' | 'vale_seis'
  | 'envido' | 'real_envido' | 'falta_envido'
  | 'win' | 'lose';

const SOURCES: Record<SoundKey, any> = {
  card_play:    require('../assets/audio/card_play.wav'),
  truco:        require('../assets/audio/truco.wav'),
  retruco:      require('../assets/audio/retruco.wav'),
  vale_quatro:  require('../assets/audio/vale_quatro.wav'),
  vale_seis:    require('../assets/audio/vale_seis.wav'),
  envido:       require('../assets/audio/envido.wav'),
  real_envido:  require('../assets/audio/real_envido.wav'),
  falta_envido: require('../assets/audio/falta_envido.wav'),
  win:          require('../assets/audio/win.wav'),
  lose:         require('../assets/audio/lose.wav'),
};

const pool: Partial<Record<SoundKey, Audio.Sound>> = {};
let muted = false;
let ready = false;

export async function initSounds(): Promise<void> {
  if (ready) return;
  ready = true;

  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    staysActiveInBackground: false,
  });

  await Promise.all(
    (Object.keys(SOURCES) as SoundKey[]).map(async key => {
      try {
        const { sound } = await Audio.Sound.createAsync(SOURCES[key], { shouldPlay: false });
        pool[key] = sound;
      } catch (e) {
        console.warn(`[sound] load failed: ${key}`, e);
      }
    })
  );
}

export async function playSound(key: SoundKey): Promise<void> {
  if (muted) return;
  const sound = pool[key];
  if (!sound) return;
  try {
    await sound.setPositionAsync(0);
    await sound.playAsync();
  } catch (e) {
    console.warn(`[sound] play failed: ${key}`, e);
  }
}

export function setMuted(value: boolean): void {
  muted = value;
}

export function trucoLevelToSound(level: TrucoLevel): SoundKey | null {
  if (level === 'truco')      return 'truco';
  if (level === 'retruco')    return 'retruco';
  if (level === 'vale_quatro') return 'vale_quatro';
  if (level === 'vale_seis')  return 'vale_seis';
  return null;
}
