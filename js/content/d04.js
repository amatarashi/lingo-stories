import { levels } from './episode.js';
import { ask, beat, button, camden, camdenWords, clue, end, fx, goIf, option, say, scene } from './camden.js';

const sample = (title, sound, text, ru) => ({ icon: '🎧', title, cue: sound, text, ru });
export default camden(4, 'Out of Context', 'Leo’s export', {
  a1: "Leo put a mark on the copy. Which one did he send?",
  a2: "A copy has Leo’s mark. What did he send?",
  b1: "One version carries Leo’s mark. Can you tell which file he sent?",
}, {
  a1: "Лео пометил копию. Какую он отправил?",
  a2: "На копии метка Лео. Что он отправил?",
  b1: "На одной версии осталась метка Лео. Можешь определить, какой файл он отправил?",
}, {
  scenes: ['press', 'booth', 'studio'],
  words: { permission: camdenWords.permission, tap: camdenWords.tap, take: camdenWords.take },
  clues: {
    publicCut: sample('The promo', 'camden-promo', {
      a1: "You hear a tap, then another. Then someone laughs.",
      a2: "Two taps. Then a laugh.",
      b1: "Listen for two taps followed by a laugh.",
    }, {
      a1: "Слышен стук, потом ещё один. Затем кто-то смеётся.",
      a2: "Два стука. Потом смех.",
      b1: "Прислушайся. После двух стуков слышен смех.",
    }),
    cleanCut: sample('Band copy · A', 'camden-close', {
      a1: "You hear the piano first. There are no taps.",
      a2: "The song starts with piano. No taps.",
      b1: "The piano comes in straight away, with no taps before it.",
    }, {
      a1: "Сначала слышно пианино. Стуков нет.",
      a2: "Песня начинается с пианино. Стуков нет.",
      b1: "Пианино вступает сразу, без стуков перед ним.",
    }),
    markedCut: sample('Review copy · B', 'camden-room', {
      a1: "Two taps come before the piano. That’s Leo’s sign.",
      a2: "Two taps before the piano. Leo’s mark.",
      b1: "Those two taps before the piano are how Leo marks his copies.",
    }, {
      a1: "Перед пианино два стука. Это знак Лео.",
      a2: "Два стука перед пианино. Метка Лео.",
      b1: "Лео помечает свои копии двумя стуками перед вступлением пианино.",
    }),
  },
  beats: [
    scene('press', 'press-wide', 'Tidewater · 11:00'),
    say('kit', {
      a1: "I didn’t ask for that video. Shall I say so on camera?",
      a2: "I didn’t ask for that clip. Do you want me to say that on camera?",
      b1: "I never asked for them to use that clip. Do you want me to make that clear on camera?",
    }, {
      a1: "Я не просил выкладывать это видео. Сказать об этом на камеру?",
      a2: "Я не просил выкладывать ролик. Хочешь, скажу это перед камерой?",
      b1: "Я не просил их использовать этот фрагмент. Хочешь, я прямо скажу об этом на камеру?",
    }, { shot: 'kit-close' }),
    goIf('camdenOnePhoto', 'photo'),
    say('narr', {
      a1: "You sit next to Kit. You leave some space.",
      a2: "There’s a seat beside Kit. You leave a little space between you.",
      b1: "You take the seat beside Kit, leaving a small gap between you.",
    }, {
      a1: "Ты садишься рядом с Китом и оставляешь между вами немного места.",
      a2: "Рядом с Китом свободное место. Ты оставляешь между вами немного пространства.",
      b1: "Ты занимаешь место рядом с Китом и чуть отодвигаешься.",
    }, { shot: 'press-wide', goto: 'before' }),
    say('narr', {
      a1: "They ask to take the photo. You look at the picture first.",
      a2: "They ask for the photo you agreed to. You check the frame before they put the camera down.",
      b1: "They ask to take the photo you agreed to, and you check what’s in the frame before they lower the camera.",
    }, {
      a1: "Они просят сделать фото. Ты сначала смотришь, что попало в кадр.",
      a2: "Тебя просят сделать то фото, на которое ты согласилась. Ты проверяешь кадр, прежде чем фотограф опускает камеру.",
      b1: "Они просят сделать фото, на которое ты согласилась. Ты успеваешь проверить кадр, пока они не опустили камеру.",
    }, { label: 'photo', shot: 'press-wide' }),
    { ...button('host', 'mic', 'mic', {
      a1: "Ready? Tap the mic.",
      a2: "Tap the microphone when you’re ready.",
      b1: "When you’re ready to start, tap the microphone.",
    }, {
      a1: "Готова? Нажми на микрофон.",
      a2: "Нажми на микрофон, когда будешь готова.",
      b1: "Когда будешь готова начать, нажми на микрофон.",
    }), label: 'before' },
    say('host', {
      a1: "You laugh before the music starts. What does Kit say?",
      a2: "You laugh right before the song. What did Kit say to you?",
      b1: "Just before the song starts, you laugh at something. What did Kit say to make you laugh?",
    }, {
      a1: "Ты смеёшься перед началом музыки. Что говорит Кит?",
      a2: "Перед самой песней ты смеёшься. Что Кит тебе сказал?",
      b1: "Ты смеёшься прямо перед началом песни. Что Кит сказал такого смешного?",
    }, { shot: 'host' }),
    ask({
      a1: "What do you say on camera?",
      a2: "How do you answer on camera?",
      b1: "How do you want to handle the question on camera?",
    }, {
      a1: "Что ты скажешь на камеру?",
      a2: "Что ответишь перед камерой?",
      b1: "Как ты хочешь ответить на этот вопрос перед камерой?",
    },
      option({
        a1: "He sang the wrong note. Ask him about his song.",
        a2: "He missed a note. Ask him about the song.",
        b1: "He missed a note, that’s all. Why don’t you ask him about the song itself?",
      }, {
        a1: "Он спел не ту ноту. Спросите его о песне.",
        a2: "Он не попал в ноту. Спросите его о песне.",
        b1: "Он просто не попал в ноту. Лучше спросите его о самой песне.",
      }, { goto: 'joke', rel: { kit: 1 }, flag: 'camdenDodged' }),
      option({
        a1: "Please stop filming.",
        a2: "Turn the camera off, please.",
        b1: "Could you stop recording and turn the camera off, please?",
      }, {
        a1: "Пожалуйста, прекратите съёмку.",
        a2: "Выключите камеру, пожалуйста.",
        b1: "Не могли бы вы прекратить съёмку и выключить камеру?",
      }, { goto: 'off', flag: 'camdenCutInterview' }),
      option({
        a1: "I didn’t say you could use that recording.",
        a2: "I didn’t give permission to use that recording.",
        b1: "You didn’t have my permission to use that recording.",
      }, {
        a1: "Я не говорила, что можно использовать эту запись.",
        a2: "Я не разрешала использовать эту запись.",
        b1: "У вас не было моего разрешения на использование этой записи.",
      }, { goto: 'public', flag: 'camdenSpokeUp' })),
    say('host', {
      a1: "OK. Kit, where is the [chorus] from?",
      a2: "All right. Kit, where did the chorus come from?",
      b1: "Fair enough. Kit, tell us how you came up with the [chorus].",
    }, {
      a1: "Ладно. Кит, откуда припев?",
      a2: "Хорошо. Кит, откуда взялся припев?",
      b1: "Понятно. Кит, расскажи, как появился припев.",
    }, { label: 'joke', shot: 'host', goto: 'hall' }),
    { ...button('narr', 'mic', 'mic', {
      a1: "Switch off the mic.",
      a2: "Turn the microphone off.",
      b1: "Switch off the microphone to end the interview.",
    }, {
      a1: "Отключи микрофон.",
      a2: "Выключи микрофон.",
      b1: "Выключи микрофон, чтобы закончить интервью.",
    }), label: 'off' },
    say('kit', {
      a1: "That’s all. Let’s go.",
      a2: "We’re done here. Come on.",
      b1: "I think we’ve said enough here. Let’s get out of here.",
    }, {
      a1: "На этом всё. Пойдём.",
      a2: "Мы закончили. Пойдём.",
      b1: "Думаю, здесь мы уже всё сказали. Пойдём отсюда.",
    }, { shot: 'kit-close', goto: 'hall' }),
    say('host', {
      a1: "That changes things. Do we keep it?",
      a2: "That changes the story. Do you want that left in?",
      b1: "That puts a different spin on the story. Should we keep that part in the interview?",
    }, {
      a1: "Тогда всё меняется. Оставим это в записи?",
      a2: "Это меняет историю. Ты хочешь оставить эту фразу в записи?",
      b1: "Это меняет смысл истории. Оставим эту часть в интервью?",
    }, { label: 'public', shot: 'host' }),
    say('narr', {
      a1: "You nod. They stop asking about Kit’s words.",
      a2: "You nod. No one asks you what Kit said again.",
      b1: "You nod, and no one brings up Kit’s comment again.",
    }, {
      a1: "Ты киваешь. Они больше не спрашивают, что сказал Кит.",
      a2: "Ты киваешь. Никто больше не спрашивает, что сказал Кит.",
      b1: "Ты киваешь, и к вопросу о словах Кита больше никто не возвращается.",
    }),
    { ...scene('booth', 'sienna-booth', 'Studio 2 · After the interview'), label: 'hall' },
    say('sienna', {
      a1: "I asked Dana to take my voice out of the video. I didn’t want my demo in it.",
      a2: "I asked Dana to take my voice out of that promo. She knew I didn’t want my demo in it.",
      b1: "I asked Dana to cut my voice from the promo. She knew I didn’t want that demo used in the video.",
    }, {
      a1: "Я попросила Дану убрать мой голос из ролика. Я не хотела, чтобы в нём было моё демо.",
      a2: "Я просила Дану убрать мой голос из рекламы. Она знала, что я не хочу, чтобы туда попало моё демо.",
      b1: "Я попросила Дану вырезать мой голос из проморолика. Она знала, что я против использования демо в ролике.",
    }, { shot: 'sienna-booth' }),
    say('leo', {
      a1: "I put a mark at the start of each copy. Let’s listen for it.",
      a2: "I keep a mark at the start of any review copy. Let’s check what they used.",
      b1: "I mark the beginning of every copy I send for feedback. Let’s see if the promo has that mark.",
    }, {
      a1: "Я ставлю метку в начале каждой копии. Давай послушаем, где она есть.",
      a2: "Я оставляю метку в начале каждой копии для согласования. Давай проверим, какой файл они взяли.",
      b1: "Я ставлю метку в начале каждой копии, которую отправляю на прослушивание. Проверим, есть ли она в ролике.",
    }, { shot: 'leo-record' }),
    scene('studio', 'takes', 'Studio 2 · Playback'),
    clue('publicCut'),
    clue('cleanCut'),
    clue('markedCut'),
    { type: 'decode', who: 'leo', shot: 'takes', mode: 'word', text: {
      a1: "They used copy {B}.",
      a2: "The promo matches copy {B}.",
      b1: "That mark tells us the promo used copy {B}.",
    }, ru: {
      a1: "Они взяли копию {B}.",
      a2: "Ролик совпадает с копией B.",
      b1: "По метке видно, что для ролика взяли копию {B}.",
    }, options: ['A', 'B'] },
    beat('leo', 'B. That’s my copy.', 'Two taps. That was my review copy.', 'Two taps. That’s my mark, and I’m the one who saved that export.', levels('B. Это моя копия.', 'Два стука. Это моя копия для согласования.', 'Два стука. Это моя метка, и именно я сохранил эту версию.'), { shot: 'leo-record' }),
    say('narr', {
      a1: "His hand stops above the desk. You still don’t know who got the file.",
      a2: "He stops with his hand over the desk. He hasn’t told you who he sent it to.",
      b1: "He pauses with his hand over the mixing desk. He still hasn’t said who he sent the file to.",
    }, {
      a1: "Его рука замирает над пультом. Ты всё ещё не знаешь, кто получил файл.",
      a2: "Он замирает, держа руку над пультом. Он так и не сказал, кому отправил файл.",
      b1: "Он замирает, не опуская руку на пульт. Он так и не сказал, кому отправил файл.",
    }),
    end,
  ],
});
