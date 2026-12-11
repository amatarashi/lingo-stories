import { levels } from './episode.js';
import { ask, beat, button, camden, camdenWords, clue, end, fx, goIf, option, say, scene } from './camden.js';

const proposal = {
  icon: '📄', title: 'The session offer', doc: '09:00 · TIDEWATER\nACOUSTIC SESSION\nKIT ROWE',
  text: levels('Dana wants you to work with Kit.', 'Dana wants you to help with Kit’s acoustic session.', 'Dana is offering you work on Kit’s acoustic session while the photo is still everywhere.'),
  ru: levels('Дана хочет, чтобы ты поработала с Китом.', 'Дана предлагает тебе помочь с акустической сессией Кита.', 'Дана предлагает тебе поработать на акустической сессии Кита, пока снимок ещё у всех на виду.'),
};

const coffeeNote = {
  icon: '☕', title: 'The back of the page', doc: 'JUST US?\n— K',
  text: levels('What if I ask you for coffee?', 'What if I ask you for coffee myself?', 'Never mind what they want. What if I ask you for coffee myself?'),
  ru: levels('А если я позову тебя на кофе?', 'А если я сам позову тебя на кофе?', 'Оставим разговоры о том, чего они хотят. А если я сам позову тебя на кофе?'),
};

export default camden(2, 'Nine in the Morning', 'Try my chorus', {
  a1: "Three people hear the song. Who sends it out?",
  a2: "Three people in the studio. What leaves the room?",
  b1: "Only three people hear this take. How does it get out?",
}, {
  a1: "Песню слышат трое. Кто отправит её дальше?",
  a2: "В студии трое. Кто вынесет запись наружу?",
  b1: "Этот дубль слышат только трое. Как он попадёт наружу?",
}, {
  scenes: ['office', 'night'],
  words: { chorus: camdenWords.chorus, permission: camdenWords.permission },
  clues: { brief: proposal, coffeeNote },
  beats: [
    scene('office', 'wide', 'Tidewater Records · 09:00'),
    say('dana', {
      a1: "You’re on time. Sit here.",
      a2: "Right on time. Sit down.",
      b1: "Nine on the dot. Have a seat.",
    }, { a1: "Ты вовремя. Садись сюда.", a2: "Ровно вовремя. Садись.", b1: "Ровно девять. Присаживайся." }, { shot: 'dana' }),
    goIf('tookHand', 'hand'),
    say('dana', {
      a1: "You and Kit are in the photo. Now people talk.",
      a2: "They saw you next to Kit. The story is already bigger than the photo.",
      b1: "The photo only shows you beside Kit. The rumours have already taken over.",
    }, {
      a1: "Вы с Китом на фото. Теперь все говорят о вас.",
      a2: "Они увидели тебя рядом с Китом. Слух уже громче самого снимка.",
      b1: "На снимке ты просто стоишь рядом с Китом. Но все уже обсуждают слухи.",
    }, { shot: 'dana', goto: 'offer' }),
    say('dana', {
      a1: "You took his hand. They saw it.",
      a2: "They saw you hold his hand. No one asked why.",
      b1: "They saw you take his hand and never bothered to ask what was happening.",
    }, {
      a1: "Ты взяла его за руку. Они это видели.",
      a2: "На фото ты держишь Кита за руку. Никто даже не спросил почему.",
      b1: "Они видели, как ты взяла его за руку, и даже не удосужились спросить, что случилось.",
    }, { label: 'hand', shot: 'dana' }),
    clue('brief', 'offer'),
    beat('dana', 'I want you at Kit’s acoustic session. And one photo together.', 'Help with Kit’s acoustic session. We’d like one photo together while the story is still fresh.', 'I can put you on the acoustic session. In return, I’d like one photo and for you to leave the dating story alone for now.', levels('Помоги с акустической сессией Кита. И сделайте одно совместное фото.', 'Помоги с акустической сессией Кита. Мы хотим сделать одно совместное фото, пока все ещё обсуждают эту историю.', 'Я могу взять тебя на акустическую сессию. Взамен хочу один снимок и чтобы ты пока не опровергала слух о романе.'), { shot: 'dana' }),
    fx('kit', 'wide'),
    say('kit', {
      a1: "You can work with me. You don’t have to take a photo.",
      a2: "The session and the photo are two different things. You get to say yes to one.",
      b1: "The studio job doesn’t come with a photo attached. You can agree to one and say no to the other.",
    }, {
      a1: "Ты можешь работать со мной. Фотографироваться не обязательно.",
      a2: "Сессия и фото — две разные вещи. Можно согласиться на одно и отказаться от другого.",
      b1: "Съёмка не входит в условия работы в студии. На одно можно согласиться, а от другого отказаться.",
    }, { shot: 'kit-close' }),
    ask({
      a1: "What do you say yes to?",
      a2: "What do you agree to?",
      b1: "Which part of Dana’s offer are you willing to accept?",
    }, {
      a1: "На что скажешь «да»?",
      a2: "На что согласишься?",
      b1: "Какую часть предложения Даны ты готова принять?",
    },
      option({
        a1: "One photo. Ask me first.",
        a2: "One photo. Ask me before you post it.",
        b1: "One photo, as long as I get to approve it before it goes online.",
      }, {
        a1: "Одно фото. Сначала спроси меня.",
        a2: "Одно фото. Спросите меня перед публикацией.",
        b1: "Одно фото при условии, что я одобрю его до публикации.",
      }, { goto: 'photo', flag: 'camdenOnePhoto', rel: { kit: 1 } }),
      option({
        a1: "I’ll work in the studio. No pictures.",
        a2: "I want the session. No photo.",
        b1: "I’m in for the acoustic session. Leave me out of the photos.",
      }, {
        a1: "Я буду работать в студии. Снимков не будет.",
        a2: "Я хочу работать на сессии. Без фото.",
        b1: "На акустическую сессию я согласна. В съёмке я не участвую.",
      }, { goto: 'studio-only', flag: 'camdenStudioOnly' }),
      option({
        a1: "I’m going. Call me about the job.",
        a2: "I’m leaving. You can call me about the work.",
        b1: "I’m going to leave now. If the work offer still stands, give me a call.",
      }, {
        a1: "Я ухожу. Позвони мне насчёт работы.",
        a2: "Я ухожу. По работе можете позвонить.",
        b1: "Сейчас я уйду. Если предложение о работе всё ещё в силе, позвони мне.",
      }, { goto: 'leave', flag: 'camdenWalkedOut' })),
    say('dana', {
      a1: "One photo. I won’t post it without your [permission]. I’ll write that down.",
      a2: "One photo, and nothing goes out without your [permission]. I’ll put it in writing.",
      b1: "One photo. I’ll put it in writing that nothing gets published without your [permission].",
    }, {
      a1: "Одно фото. Без твоего разрешения я его не выложу. Запишу это.",
      a2: "Одно фото. Без твоего разрешения мы ничего не выложим. Я зафиксирую это письменно.",
      b1: "Одно фото. Письменно закреплю, что ничего не публикуется без твоего разрешения.",
    }, { label: 'photo', shot: 'dana', goto: 'note' }),
    say('dana', {
      a1: "Okay. Just the studio. I need someone who listens.",
      a2: "Fine. Studio only. I still need someone who can listen.",
      b1: "Studio only, then. I still need someone who actually pays attention to what they hear.",
    }, {
      a1: "Хорошо. Только студия. Мне нужен тот, кто умеет слушать.",
      a2: "Ладно, только студия. Мне всё равно нужен человек, который умеет слушать.",
      b1: "Тогда только студия. Мне всё ещё нужен человек, который действительно вслушивается.",
    }, { label: 'studio-only', shot: 'dana', goto: 'note' }),
    say('dana', {
      a1: "Wait. Come tomorrow. You can still help with the sound.",
      a2: "Wait. Come tomorrow for the sound check. That part of the offer stands.",
      b1: "Hang on. The sound check is tomorrow, and you’re still welcome to work on it.",
    }, {
      a1: "Подожди. Приходи завтра. Ты всё ещё можешь помочь со звуком.",
      a2: "Подожди. Приходи завтра на проверку звука. Эта часть предложения в силе.",
      b1: "Погоди. Завтра проверка звука, и предложение поработать на ней остаётся в силе.",
    }, { label: 'leave', shot: 'dana' }),
    say('narr', {
      a1: "Dana goes out. Kit turns the paper over and gives it to you.",
      a2: "Dana steps out. Kit turns the page over and slides it towards you.",
      b1: "As soon as Dana leaves, Kit flips the sheet over and slides it across the desk.",
    }, {
      a1: "Дана выходит. Кит переворачивает лист и передаёт тебе.",
      a2: "Дана выходит. Кит переворачивает лист и пододвигает его к тебе.",
      b1: "Как только Дана выходит, Кит переворачивает лист и пододвигает его к тебе по столу.",
    }, { label: 'note', shot: 'kit-close' }),
    button('narr', 'coffeeNote', 'coffeeNote', {
      a1: "Turn the note over.",
      a2: "Turn over the note.",
      b1: "Flip the note to see what’s on the other side.",
    }, {
      a1: "Переверни листок.",
      a2: "Переверни записку.",
      b1: "Переверни записку и посмотри, что на другой стороне.",
    }),
    clue('coffeeNote'),
    ask({
      a1: "What is your answer?",
      a2: "What do you write back?",
      b1: "What do you put on the back of Kit’s note?",
    }, {
      a1: "Каков твой ответ?",
      a2: "Что напишешь в ответ?",
      b1: "Что напишешь на обороте записки Кита?",
    },
      option({
        a1: "Okay. You pay for the coffee.",
        a2: "Only if you buy the coffee.",
        b1: "Only if you’re buying this time.",
      }, {
        a1: "Ладно. Кофе за твой счёт.",
        a2: "Только если ты угощаешь.",
        b1: "Только если в этот раз угощаешь ты.",
      }, { goto: 'coffee', flag: 'camdenCoffeeFlirt', rel: { kit: 2 } }),
      option({
        a1: "Ask me later, when it’s over.",
        a2: "Ask me when all this is over.",
        b1: "Ask me again after the whole thing has blown over.",
      }, {
        a1: "Спроси позже, когда всё закончится.",
        a2: "Спроси, когда всё это закончится.",
        b1: "Спроси ещё раз, когда вся эта шумиха уляжется.",
      }, { goto: 'later', rel: { kit: 1 } }),
      option({
        a1: "We can work. That’s all.",
        a2: "Let’s just work together.",
        b1: "I’d rather keep this about work.",
      }, {
        a1: "Мы можем работать вместе. И всё.",
        a2: "Давай просто работать вместе.",
        b1: "Я бы предпочла, чтобы между нами была только работа.",
      }, { goto: 'work' })),
    say('kit', {
      a1: "Okay. I’ll put on a dark shirt.",
      a2: "Deal. And I’ll wear something dark.",
      b1: "You’ve got a deal. I think I’ll skip the white shirt this time.",
    }, {
      a1: "Хорошо. Надену тёмную рубашку.",
      a2: "Договорились. И надену что-нибудь тёмное.",
      b1: "По рукам. В этот раз, пожалуй, обойдусь без белой рубашки.",
    }, { label: 'coffee', shot: 'kit-close', goto: 'night' }),
    say('kit', {
      a1: "Okay. I’ll wait.",
      a2: "All right. I can wait.",
      b1: "Fair enough. There’s no rush from me.",
    }, { a1: "Хорошо. Подожду.", a2: "Ладно. Я подожду.", b1: "Договорились. Я тебя не тороплю." }, { label: 'later', shot: 'kit-close', goto: 'night' }),
    say('kit', {
      a1: "Okay. See you there.",
      a2: "Okay. See you in the studio.",
      b1: "All right, then. I’ll see you at the studio.",
    }, {
      a1: "Ладно. Увидимся там.",
      a2: "Хорошо. Увидимся в студии.",
      b1: "Ну что ж. До встречи в студии.",
    }, { label: 'work', shot: 'kit-close' }),
    { ...scene('night', 'wide', 'Camden · 22:41'), label: 'night' },
    say('ava', {
      a1: "You’ve got your headphones on. Tea? I know that look.",
      a2: "Headphones? I’ve got tea. You’ve got that look again.",
      b1: "Headphones on, that look on your face again. I’ve made tea.",
    }, {
      a1: "Ты в наушниках. Чаю? Знакомое лицо.",
      a2: "В наушниках? У меня чай. А у тебя опять это лицо.",
      b1: "Ты опять в наушниках и с этим выражением лица. Я заварила чай.",
    }, { shot: 'ava' }),
    { type: 'chat', with: 'kit', title: '22:42', msgs: [
      { from: 'kit', text: {
        a1: "Here’s the song for tomorrow. The start needs work.",
        a2: "Here’s the demo for tomorrow. The start is rough.",
        b1: "I’m sending you tomorrow’s demo. Don’t judge the first few seconds too harshly.",
      }, ru: {
        a1: "Вот песня на завтра. Начало надо поправить.",
        a2: "Вот демо на завтра. Начало пока сырое.",
        b1: "Скидываю демо на завтра. Не суди слишком строго первые несколько секунд.",
      } },
      { from: 'kit', text: {
        a1: "Play it from the start. Before I sing.",
        a2: "Listen from the very start, before I come in.",
        b1: "Listen to the bit right at the beginning, before you hear me come in.",
      }, ru: {
        a1: "Включи с начала. До того, как я запою.",
        a2: "Послушай с самого начала, до того как я вступлю.",
        b1: "Послушай то, что звучит в самом начале, до моего вступления.",
      } },
    ] },
    say('sienna', {
      a1: "Try my [chorus]. It sounds good with your voice.",
      a2: "Try my [chorus]. I think it fits your voice.",
      b1: "Give my [chorus] a go. I think it’ll suit the way you sing.",
    }, {
      a1: "Попробуй мой припев. С твоим голосом он хорошо звучит.",
      a2: "Попробуй мой припев. Мне кажется, он подходит твоему голосу.",
      b1: "Попробуй спеть мой припев. Мне кажется, он подойдёт к твоей манере.",
    }),
    fx('camden-piano'),
    say('ava', {
      a1: "Is that Sienna? Wait.",
      a2: "Wait. That’s Sienna, right?",
      b1: "Hang on a second. I’m sure that’s Sienna’s voice.",
    }, {
      a1: "Это Сиенна? Подожди.",
      a2: "Подожди. Это Сиенна, да?",
      b1: "Минуту. По-моему, это точно голос Сиенны.",
    }, { shot: 'ava' }),
    end,
  ],
});
