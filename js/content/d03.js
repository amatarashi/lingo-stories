import { levels } from './episode.js';
import { ask, beat, button, camden, camdenWords, end, fx, goIf, option, say, scene } from './camden.js';

export default camden(3, 'Stay for One More Take', 'They used your laugh', {
  a1: "The song was just for us. Who sent it?",
  a2: "Who sent a recording meant just for the room?",
  b1: "Who shared the take that was supposed to stay in the studio?",
}, {
  a1: "Песня была только для нас. Кто её отправил?",
  a2: "Кто отправил запись, которая должна была остаться в студии?",
  b1: "Кто разослал дубль, который должен был остаться в студии?",
}, {
  scenes: ['studio', 'alley', 'night'],
  words: { take: camdenWords.take, close: camdenWords.close, mute: camdenWords.mute },
  clues: {},
  beats: [
    scene('studio', 'wide', 'Studio 2 · After closing'),
    say('leo', {
      a1: "Kit says you heard the song. Good. Now listen to the piano.",
      a2: "Kit said you heard the demo. Good. Listen again, with just the piano this time.",
      b1: "Kit told me you’d heard the demo. This time, let’s isolate the piano and listen to what it does on its own.",
    }, {
      a1: "Кит говорит, ты уже слышала песню. Отлично. Теперь послушай пианино.",
      a2: "Кит сказал, ты послушала демо. Отлично. Теперь послушай одно пианино.",
      b1: "Кит сказал, что ты слышала демо. Теперь оставим одно пианино и послушаем, как оно звучит само по себе.",
    }, { shot: 'leo-record' }),
    button('leo', 'desk', 'piano', {
      a1: "Press PIANO. Listen.",
      a2: "Tap PIANO. Bring the piano in.",
      b1: "Use PIANO to bring that track into the mix.",
    }, {
      a1: "Нажми PIANO и послушай.",
      a2: "Нажми PIANO. Включи дорожку пианино.",
      b1: "Нажми PIANO, чтобы добавить эту дорожку в микс.",
    }, ['vocal']),
    fx('camden-piano'),
    say('kit', {
      a1: "Can I sit and sing?",
      a2: "Wait. Can I do it sitting down?",
      b1: "Hang on. Do you mind if I sing this one from the chair?",
    }, {
      a1: "Можно спеть сидя?",
      a2: "Подожди. Можно спеть сидя?",
      b1: "Погоди. Ты не против, если этот дубль я спою сидя?",
    }, { shot: 'kit-studio' }),
    button('leo', 'desk', 'vocal', {
      a1: "Press VOICE next.",
      a2: "Now tap VOICE.",
      b1: "Bring in the vocal track with the VOICE button.",
    }, {
      a1: "Следующей нажми VOICE.",
      a2: "Теперь нажми VOICE.",
      b1: "Добавь вокальную дорожку кнопкой VOICE.",
    }, ['piano']),
    say('kit', {
      a1: "Keep the light on. I’ll come back.",
      a2: "Leave the light on. I’ll find my way back.",
      b1: "Leave a light on for me. I’ll find my way home.",
    }, {
      a1: "Не гаси свет. Я вернусь.",
      a2: "Оставь свет включённым. Я найду дорогу обратно.",
      b1: "Оставь для меня свет. Я найду дорогу домой.",
    }, { shot: 'kit-studio' }),
    say('narr', {
      a1: "Kit gets the last note wrong. He makes a funny face. You laugh before he can sing it again.",
      a2: "Kit misses the last note. He looks at you and pulls a face. You laugh before he can ask for another take.",
      b1: "Kit misses the last note and pulls a face at you. Before he can call for another take, you burst out laughing.",
    }, {
      a1: "Кит берёт последнюю ноту неправильно. Он смешно морщится. Ты смеёшься, прежде чем он успевает спеть снова.",
      a2: "Кит промахивается на последней ноте. Смотрит на тебя и смешно морщится. Ты смеёшься, прежде чем он успевает попросить ещё дубль.",
      b1: "Кит промахивается с последней нотой и корчит тебе рожицу. Ты прыскаешь со смеху, прежде чем он успевает попросить ещё дубль.",
    }),
    say('leo', {
      a1: "That was the room sound. The other [take] is quiet. You can hear him breathe.",
      a2: "That was the room version. The other [take] is softer. You can hear him breathe.",
      b1: "That was the room recording. On the other [take], he’s close enough to the mic that you can hear every breath.",
    }, {
      a1: "Это был звук комнаты. Другой дубль тихий. Слышно его дыхание.",
      a2: "Это была запись из комнаты. Другой дубль тише. Слышно, как он дышит.",
      b1: "Это была запись из комнаты. В другом дубле он так близко к микрофону, что слышен каждый вдох.",
    }, { shot: 'leo-record' }),
    button('leo', 'takes', 'takeA', {
      a1: "Press A. Listen to the quiet take.",
      a2: "Tap A. Listen to the close take.",
      b1: "Select A to hear the version recorded close to the microphone.",
    }, {
      a1: "Нажми A и послушай тихий дубль.",
      a2: "Нажми A. Послушай тихий дубль у микрофона.",
      b1: "Выбери A, чтобы услышать версию, записанную вблизи микрофона.",
    }, ['takeB']),
    fx('camden-close'),
    button('leo', 'takes', 'takeB', {
      a1: "Press B. Hear the sound of the room.",
      a2: "Tap B. Listen to the room take.",
      b1: "Select B to hear the take with the room sound still in it.",
    }, {
      a1: "Нажми B. Послушай, как звучит комната.",
      a2: "Нажми B. Послушай дубль со звуком комнаты.",
      b1: "Выбери B, чтобы послушать дубль, в котором сохранился звук комнаты.",
    }, ['takeA']),
    fx('camden-room'),
    ask({
      a1: "What should we play for the band?",
      a2: "Which version do you want the band to hear?",
      b1: "Which of the two mixes would you put in front of the band?",
    }, {
      a1: "Что включим группе?",
      a2: "Какой вариант показать группе?",
      b1: "Какой из двух миксов ты бы показала группе?",
    },
      option({
        a1: "A. The quiet one.",
        a2: "A. Keep it close.",
        b1: "A. Keep the version that feels close to the listener.",
      }, {
        a1: "A. Тихий дубль.",
        a2: "A. Оставим тихий дубль.",
        b1: "A. Оставим вариант, где голос звучит близко к слушателю.",
      }, { goto: 'close', flag: 'camdenCloseMix' }),
      option({
        a1: "B. Keep the room sound.",
        a2: "B. Keep the room in.",
        b1: "B. Leave the sound of the room in the mix.",
      }, {
        a1: "B. Сохраним звук комнаты.",
        a2: "B. Оставим звук комнаты.",
        b1: "B. Пусть в миксе останется звучание комнаты.",
      }, { goto: 'room', flag: 'camdenRoomMix' })),
    say('leo', {
      a1: "We’ll use A. I’ll save your note too.",
      a2: "A it is. I’ll save it with your note.",
      b1: "We’re going with A. I’ll keep your note alongside the recording.",
    }, {
      a1: "Берём A. Твою пометку тоже сохраню.",
      a2: "Тогда A. Сохраню его вместе с твоей пометкой.",
      b1: "Выбираем A. Твою пометку сохраню рядом с записью.",
    }, { label: 'close', shot: 'leo-record', goto: 'after' }),
    say('leo', {
      a1: "We’ll use B. We’ll hear the room.",
      a2: "B it is. I’ll leave the room sound in.",
      b1: "Let’s go with B. I’ll keep the sound of the room in the mix.",
    }, {
      a1: "Берём B. В нём слышна комната.",
      a2: "Тогда B. Оставлю звук комнаты.",
      b1: "Остановимся на B. В миксе оставлю звучание комнаты.",
    }, { label: 'room', shot: 'leo-record' }),
    say('kit', {
      a1: "Want to go for a walk?",
      a2: "Do you want some air? Just a walk.",
      b1: "Fancy a bit of fresh air? We could just take a walk.",
    }, {
      a1: "Хочешь прогуляться?",
      a2: "Хочешь выйти на воздух? Просто прогуляемся.",
      b1: "Хочешь немного свежего воздуха? Можем просто пройтись.",
    }, { label: 'after', shot: 'kit-studio' }),
    say('leo', {
      a1: "You can stay. I made a song for myself.",
      a2: "You can stay if you like. I have something I made that isn’t for work.",
      b1: "Stick around if you want. I’ve got something of my own I could play you.",
    }, {
      a1: "Можешь остаться. Я написал песню для себя.",
      a2: "Если хочешь, можешь остаться. У меня есть кое-что своё, не для работы.",
      b1: "Оставайся, если хочешь. Могу поставить тебе кое-что из своего.",
    }, { shot: 'leo-record' }),
    ask({
      a1: "What do you do now?",
      a2: "How do you end the night?",
      b1: "How would you rather spend the rest of the night?",
    }, {
      a1: "Что будешь делать сейчас?",
      a2: "Как закончишь этот вечер?",
      b1: "Как тебе хочется провести остаток вечера?",
    },
      option({ a1: "Walk with Kit.", a2: "Go for a walk with Kit.", b1: "Head out with Kit for a walk." }, { a1: "Пойти с Китом.", a2: "Пойти прогуляться с Китом.", b1: "Выйти с Китом прогуляться." }, { goto: 'walk', flag: 'camdenNightKit', rel: { kit: 2 } }),
      option({
        a1: "Stay with Leo. Listen.",
        a2: "Stay and listen with Leo.",
        b1: "Stay in the studio and hear what Leo made.",
      }, {
        a1: "Остаться с Лео и послушать.",
        a2: "Остаться и послушать музыку с Лео.",
        b1: "Остаться в студии и послушать, что написал Лео.",
      }, { goto: 'listen', flag: 'camdenNightLeo', rel: { leo: 2 } }),
      option({ a1: "Go back to Ava.", a2: "Go home to Ava.", b1: "Call it a night and head home to Ava." }, { a1: "Вернуться к Эйве.", a2: "Пойти домой к Эйве.", b1: "На сегодня хватит. Пойти домой к Эйве." }, { goto: 'morning', flag: 'camdenNightHome', rel: { ava: 1 } })),
    { ...scene('alley', 'steps', 'The Lantern · 23:16'), label: 'walk' },
    say('kit', {
      a1: "You laughed. I stopped worrying about the song.",
      a2: "When you laughed in there, I forgot I was meant to get it right.",
      b1: "The second you laughed, I stopped trying to get every note right.",
    }, {
      a1: "Ты засмеялась, и я перестал переживать из-за песни.",
      a2: "Когда ты там засмеялась, я забыл, что должен спеть идеально.",
      b1: "Как только ты засмеялась, я перестал пытаться идеально взять каждую ноту.",
    }, { shot: 'kit-close', goto: 'morning' }),
    { ...fx('camden-leo', 'leo-record'), label: 'listen' },
    beat('leo', 'I never play that for anyone.', 'I made it on the night bus. I’ve never played it for anyone here.', 'I wrote it on the night bus home. I’ve never let anyone at the label hear it before.', levels('Я никому это не включаю.', 'Я придумал это в ночном автобусе. Здесь никто ещё этого не слышал.', 'Я написал это в ночном автобусе по дороге домой. Раньше я никому в лейбле этого не включал.'), { shot: 'leo-record' }),
    { ...scene('night', 'wide', 'Camden · 07:08'), label: 'morning' },
    say('ava', {
      a1: "Wake up. You’re laughing in Kit’s video.",
      a2: "Wake up. Why am I hearing you laugh in Kit’s new video?",
      b1: "You need to wake up. Is that seriously you laughing in Kit’s new video?",
    }, {
      a1: "Просыпайся. В ролике Кита слышно, как ты смеёшься.",
      a2: "Просыпайся. Почему в новом ролике Кита слышно, как ты смеёшься?",
      b1: "Вставай. Это серьёзно ты смеёшься в новом ролике Кита?",
    }, { shot: 'ava' }),
    fx('camden-promo'),
    goIf('camdenCloseMix', 'cut-a'),
    say('narr', {
      a1: "That’s your room take. You laugh, and then the music starts.",
      a2: "It’s your room version. Your laugh is right before the first note.",
      b1: "They used the take with the room sound, and your laugh is still there just before the first note.",
    }, {
      a1: "Это твой дубль из комнаты. Сначала твой смех, потом музыка.",
      a2: "Это твой дубль со звуком комнаты. Твой смех слышно прямо перед первой нотой.",
      b1: "Они взяли дубль со звуком комнаты и оставили твой смех прямо перед первой нотой.",
    }, { goto: 'post' }),
    say('narr', {
      a1: "That’s your soft take. Your laugh is from the other one.",
      a2: "It’s your close version, but someone put your laugh from the room take at the start.",
      b1: "It’s the close recording you picked, with your laugh from the room take spliced into the intro.",
    }, {
      a1: "Это твой тихий дубль. Смех взяли из другого.",
      a2: "Это твой тихий дубль, но кто-то вставил смех из записи комнаты в самое начало.",
      b1: "Это выбранная тобой близкая запись, но в её вступление вмонтировали твой смех из дубля со звуком комнаты.",
    }, { label: 'cut-a' }),
    { type: 'chat', label: 'post', with: 'dana', title: 'Tidewater · 07:10', msgs: [
      { from: 'dana', text: {
        a1: "The video is out. Interview at eleven. They want to ask about your laugh.",
        a2: "The promo is out. Interview at eleven. They want to ask you about that laugh.",
        b1: "The promo’s gone live. The interview’s at eleven, and the first thing they want to know is why you laughed.",
      }, ru: {
        a1: "Видео вышло. Интервью в одиннадцать. Спросят, почему ты смеялась.",
        a2: "Ролик вышел. Интервью в одиннадцать. Хотят спросить тебя про этот смех.",
        b1: "Ролик уже вышел. Интервью в одиннадцать, и первый вопрос будет о том, почему ты засмеялась.",
      } },
    ] },
    end,
  ],
});
