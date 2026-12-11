import { levels } from './episode.js';
import { ask, beat, button, camden, camdenWords, clue, end, fx, goIf, option, say, scene } from './camden.js';

const sample = (title, sound, text, ru) => ({ icon: '🎧', title, cue: sound, text, ru });
export default camden(4, 'Out of Context', 'Leo’s export', 'A copy has Leo’s mark. What did he send?', 'На копии метка Лео. Что он отправил?', {
  scenes: ['press', 'booth', 'studio'],
  words: { permission: camdenWords.permission, tap: camdenWords.tap, take: camdenWords.take },
  clues: {
    publicCut: sample('The promo', 'camden-promo', 'Two taps. Then a laugh.', 'Два стука. Потом смех.'),
    cleanCut: sample('Band copy · A', 'camden-close', 'The song starts with piano. No taps.', 'Песня начинается с пианино. Стуков нет.'),
    markedCut: sample('Review copy · B', 'camden-room', 'Two taps before the piano. Leo’s mark.', 'Два стука перед пианино. Метка Лео.'),
  },
  beats: [
    scene('press', 'press-wide', 'Tidewater · 11:00'),
    say('kit', 'I didn’t ask for that clip. Do you want me to say that on camera?', 'Я не просил выкладывать ролик. Хочешь, скажу это перед камерой?', { shot: 'kit-close' }),
    goIf('camdenOnePhoto', 'photo'),
    say('narr', 'There’s a seat beside Kit. You leave a little space between you.', 'Рядом с Китом свободное место. Ты оставляешь между вами немного пространства.', { shot: 'press-wide', goto: 'before' }),
    say('narr', 'They ask for the photo you agreed to. You check the frame before they put the camera down.', 'Тебя просят сделать то фото, на которое ты согласилась. Ты проверяешь кадр, прежде чем фотограф опускает камеру.', { label: 'photo', shot: 'press-wide' }),
    { ...button('host', 'mic', 'mic', 'Tap the microphone when you’re ready.', 'Нажми на микрофон, когда будешь готова.'), label: 'before' },
    say('host', 'You laugh right before the song. What did Kit say to you?', 'Перед самой песней ты смеёшься. Что Кит тебе сказал?', { shot: 'host' }),
    ask('How do you answer on camera?', 'Что ответишь перед камерой?',
      option('He missed a note. Ask him about the song.', 'Он не попал в ноту. Спросите его о песне.', { goto: 'joke', rel: { kit: 1 }, flag: 'camdenDodged' }),
      option('Turn the camera off, please.', 'Выключите камеру, пожалуйста.', { goto: 'off', flag: 'camdenCutInterview' }),
      option('I didn’t give permission to use that recording.', 'Я не разрешала использовать эту запись.', { goto: 'public', flag: 'camdenSpokeUp' })),
    say('host', 'All right. Kit, where did the chorus come from?', 'Хорошо. Кит, откуда взялся припев?', { label: 'joke', shot: 'host', goto: 'hall' }),
    { ...button('narr', 'mic', 'mic', 'Turn the microphone off.', 'Выключи микрофон.'), label: 'off' },
    say('kit', 'We’re done here. Come on.', 'Мы закончили. Пойдём.', { shot: 'kit-close', goto: 'hall' }),
    say('host', 'That changes the story. Do you want that left in?', 'Это меняет историю. Ты хочешь оставить эту фразу в записи?', { label: 'public', shot: 'host' }),
    say('narr', 'You nod. No one asks you what Kit said again.', 'Ты киваешь. Никто больше не спрашивает, что сказал Кит.'),
    { ...scene('booth', 'sienna-booth', 'Studio 2 · After the interview'), label: 'hall' },
    say('sienna', 'I asked Dana to take my voice out of that promo. She knew I didn’t want my demo in it.', 'Я просила Дану убрать мой голос из рекламы. Она знала, что я не хочу, чтобы туда попало моё демо.', { shot: 'sienna-booth' }),
    say('leo', 'I keep a mark at the start of any review copy. Let’s check what they used.', 'Я оставляю метку в начале каждой копии для согласования. Давай проверим, какой файл они взяли.', { shot: 'leo-record' }),
    scene('studio', 'takes', 'Studio 2 · Playback'),
    clue('publicCut'),
    clue('cleanCut'),
    clue('markedCut'),
    { type: 'decode', who: 'leo', shot: 'takes', mode: 'word', text: 'The promo matches copy {B}.', ru: 'Ролик совпадает с копией B.', options: ['A', 'B'] },
    beat('leo', 'B. That’s my copy.', 'Two taps. That was my review copy.', 'Two taps. That’s my mark, and I’m the one who saved that export.', levels('B. Это моя копия.', 'Два стука. Это моя копия для согласования.', 'Два стука. Это моя метка, и именно я сохранил эту версию.'), { shot: 'leo-record' }),
    say('narr', 'He stops with his hand over the desk. He hasn’t told you who he sent it to.', 'Он замирает, держа руку над пультом. Он так и не сказал, кому отправил файл.'),
    end,
  ],
});
