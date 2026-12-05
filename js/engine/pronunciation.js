import { ipa } from './pronunciation-data.js';

export function pronunciation(text) {
  const words = text.toLowerCase().replaceAll('’', "'").match(/[a-z]+(?:'[a-z]+)*/g) || [];
  if (!words.length || words.some(word => !Object.hasOwn(ipa, word))) return '';
  return '/' + words.map(word => ipa[word]).join(' ') + '/';
}
