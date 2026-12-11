import first from './d01.js';
import { choice, line, option, word } from './episode.js';

const chars = {
  ...first.chars,
  host: { name: 'Ellie', role: 'interviewer', color: '#b5c7e9', model: 'women_Formal', voice: 'bf_emma' },
};

const scenes = {
  office: { loc: 'label', mood: 'camden-office', cast: ['dana', 'kit', 'sienna'] },
  press: { loc: 'label', mood: 'camden-press', cast: ['host', 'kit'] },
  studio: { loc: 'studio', mood: 'camden-session', cast: ['kit', 'leo'] },
  booth: { loc: 'studio', mood: 'camden-booth', cast: ['leo', 'sienna'] },
  night: { loc: 'flat', mood: 'night', cast: ['ava', 'me'] },
  alley: { loc: 'street', mood: 'camden-quiet', cast: ['kit'] },
};

export function camden(n, title, endTitle, teaser, teaserRu, part) {
  return {
    id: 'D-0' + n, story: first.story, title, part: 'Episode ' + n, icon: '🎧',
    endTitle, teaser, teaserRu, chars, rel: first.rel,
    ...part,
    scenes: Object.fromEntries(part.scenes.map(key => [key, scenes[key]])),
  };
}

export const scene = (to, shot, caption) => ({ type: 'scene', to, shot, caption, reset: true });
export const fx = (name, shot) => ({ type: 'fx', fx: name, shot });
export const clue = (id, label) => ({ type: 'clue', id, label });
export const goIf = (flag, goto) => ({ type: 'branch', flag, goto });
export const end = { type: 'end' };
export const ask = (text, ru, ...options) => choice({ text, ru }, ...options);
export const say = (who, text, ru, extra = {}) => ({ type: 'line', who, text, ru, ...extra });
export const beat = line;
export const button = (who, shot, target, text, ru, others = []) => ({
  type: 'task', who, shot, targets: [target, ...others], steps: [{ do: target, text, ru, sound: 'click' }],
});

export const camdenWords = {
  chorus: word('chorus', 'припев', 'Try my ___.', 'Попробуй мой припев.'),
  take: word('take', 'дубль', 'Let’s listen to the first ___.', 'Послушаем первый дубль.'),
  permission: word('permission', 'разрешение', 'You need my ___ to post that.', 'Чтобы это опубликовать, нужно моё разрешение.'),
  credit: word('credit', 'указание авторства', 'I want a writing ___ for the song.', 'Я хочу, чтобы меня указали в авторах песни.'),
  mute: word('mute', 'выключать звук', 'Please ___ the piano.', 'Пожалуйста, выключи звук пианино.'),
  draft: word('draft', 'черновик', 'This is only a ___.', 'Это только черновик.'),
  tap: word('tap', 'лёгкий стук', 'I hear two ___s before the song.', 'Перед песней слышны два лёгких удара.'),
  close: word('close', 'близко', 'Stand ___ to the microphone.', 'Встань ближе к микрофону.'),
};

export { option };
