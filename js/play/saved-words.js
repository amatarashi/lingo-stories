import { removeSavedWord, S } from '../engine/vocab.js';
import { speak } from '../engine/sound.js';
import { pronunciation } from '../engine/pronunciation.js';

export function renderSavedWords(container, refresh) {
  const entries = Object.entries(S.savedWords).reverse();
  container.replaceChildren();
  if (!entries.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'Нажми на слово в реплике, затем «Сохранить слово».';
    container.append(empty);
    return;
  }
  for (const [key, { word, ru }] of entries) {
    const row = document.createElement('div');
    row.className = 'wd saved-word';
    row.innerHTML = '<div><b></b> <button type="button" class="word-audio" aria-label="Послушать">🔊</button><div class="word-ipa"></div><div class="word-meaning"></div></div><button type="button" class="word-remove">Удалить</button>';
    row.querySelector('b').textContent = word;
    row.querySelector('.word-ipa').textContent = pronunciation(word);
    row.querySelector('.word-meaning').textContent = ru || 'Перевод пока недоступен';
    row.querySelector('.word-audio').onclick = () => speak(word);
    row.querySelector('.word-remove').onclick = () => {
      removeSavedWord(key);
      refresh();
    };
    container.append(row);
  }
}
