import arrival from './c01.js';
import { choice, line, option, levels } from './episode.js';

const chars = {
  ...arrival.chars,
  priya: {
    name: 'Priya', role: 'college student', color: '#bca8ee', model: 'women_Casual', voice: 'bf_isabella',
    tint: { White: '#695687', Hair_Blond: '#211816' },
  },
};

export function chapter(number, title, scenes, beats, detail) {
  return {
    id: 'C-0' + number, story: arrival.story, title, part: 'Chapter ' + number, icon: '📖',
    chars, rel: [...arrival.rel, 'priya'], clueOk: 'Запомнить ✓', scenes, beats, ...detail,
  };
}

export const scene = (to, shot, caption, extra) => ({ type: 'scene', to, shot, caption, reset: true, ...extra });
export const say = (who, shot, en, ru, extra) => line(who, ...en, levels(...ru), { shot, ...extra });
export const ask = (en, ru, ...options) => choice({ text: levels(...en), ru: levels(...ru) }, ...options);
export const answer = (en, ru, extra) => option(levels(...en), levels(...ru), extra);
export const message = (from, en, ru) => ({ from, text: levels(...en), ru: levels(...ru) });
export const clue = id => ({ type: 'clue', id });
