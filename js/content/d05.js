import { levels } from './episode.js';
import { ask, beat, camden, camdenWords, end, fx, goIf, option, say, scene } from './camden.js';

export default camden(5, 'Away from the Cameras', 'The whole message', {
  a1: "Sienna wants you to hear the part they took out.",
  a2: "Sienna wants you to hear the part that was cut.",
  b1: "Sienna wants you to listen to the part that didn’t make it into the clip.",
}, {
  a1: "Сиенна хочет, чтобы ты услышала то, что вырезали.",
  a2: "Сиенна хочет, чтобы ты услышала вырезанную часть.",
  b1: "Сиенна хочет, чтобы ты послушала часть записи, которая не попала в ролик.",
}, {
  scenes: ['studio', 'alley', 'night'],
  words: { permission: camdenWords.permission, draft: camdenWords.draft },
  clues: {},
  beats: [
    scene('studio', 'leo-record', 'Studio 2 · 21:38'),
    say('leo', {
      a1: "Please close the door. I need to tell you something.",
      a2: "Close the door. I owe you an answer.",
      b1: "Could you shut the door? It’s time I explained what happened.",
    }, {
      a1: "Прикрой дверь, пожалуйста. Мне нужно тебе кое-что сказать.",
      a2: "Закрой дверь. Я должен тебе объяснение.",
      b1: "Можешь закрыть дверь? Пора мне объяснить, что случилось.",
    }, { shot: 'leo-record' }),
    goIf('camdenCloseMix', 'mix-a'),
    say('leo', {
      a1: "I sent Dana the room version. You made it sound good. I wanted her to hear it.",
      a2: "I sent your room take to Dana. You’d made it work, and I wanted her to hear it.",
      b1: "I shared the room [take] with Dana because I wanted her to hear how well you’d put it together.",
    }, {
      a1: "Я отправил Дане версию со звуком комнаты. У тебя хорошо получилось, и я хотел, чтобы она это услышала.",
      a2: "Я отправил Дане твой дубль со звуком комнаты. У тебя получилось, и я хотел, чтобы она это услышала.",
      b1: "Я отправил Дане дубль со звуком комнаты, чтобы она услышала, как здорово ты его собрала.",
    }, { shot: 'leo-record', goto: 'why' }),
    say('leo', {
      a1: "I sent Dana the close version. I left some room sound at the start. Your laugh was in it.",
      a2: "I sent your close take to Dana, with a little bit of the room sound at the front. That’s where she got your laugh.",
      b1: "I sent Dana the close-mic [take] with a little of the room sound up front. That’s the bit she took your laugh from.",
    }, {
      a1: "Я отправил Дане версию с близкого микрофона. В начале оставил немного звука комнаты. Там и был твой смех.",
      a2: "Я отправил Дане твой тихий дубль и добавил в начало немного звука комнаты. Оттуда она и взяла твой смех.",
      b1: "Я отправил Дане дубль с близкого микрофона, оставив в начале немного звука комнаты. Именно оттуда она взяла твой смех.",
    }, { label: 'mix-a', shot: 'leo-record' }),
    beat('leo', 'I wanted her to pay you for your work. I should have asked you.', 'I sent the [draft] so Dana could hear your work and pay you for the next session. I should have asked first.', 'I wanted Dana to hear what you could do, and to offer you paid studio time. Good intentions don’t make it my file to give away.', levels('Я хотел, чтобы она заплатила тебе за работу. Надо было спросить тебя.', 'Я отправил черновик, чтобы Дана услышала твою работу и оплатила следующую сессию. Нужно было сначала спросить тебя.', 'Я хотел, чтобы Дана услышала, на что ты способна, и предложила тебе оплачиваемую работу в студии. Намерения не давали мне права отдавать твой файл.'), { label: 'why', shot: 'leo-record' }),
    ask({
      a1: "What do you ask Leo to do?",
      a2: "Where do you draw the line?",
      b1: "What needs to change before you can trust Leo with another recording?",
    }, {
      a1: "О чём ты попросишь Лео?",
      a2: "Что для тебя здесь важно?",
      b1: "Что должно измениться, прежде чем ты снова доверишь Лео запись?",
    },
      option({
        a1: "Ask me first, then you can send it.",
        a2: "You ask me before you send anything of mine.",
        b1: "Get my [permission] before you share anything I worked on.",
      }, {
        a1: "Сперва спроси меня. Потом сможешь отправить.",
        a2: "Спрашивай меня, прежде чем отправлять что-то моё.",
        b1: "Сперва получи моё разрешение, а потом отправляй то, над чем я работала.",
      }, { goto: 'terms', flag: 'camdenLeoBoundary', rel: { leo: 1 } }),
      option({
        a1: "I need a break. We can work together later.",
        a2: "I need space before we work together again.",
        b1: "I need a bit of space before I’m ready to work with you again.",
      }, {
        a1: "Мне нужна пауза. Поработаем вместе позже.",
        a2: "Мне нужно время, прежде чем мы снова будем работать вместе.",
        b1: "Мне нужно немного времени, прежде чем я буду готова снова с тобой работать.",
      }, { goto: 'space', flag: 'camdenLeoSpace' })),
    say('leo', {
      a1: "OK. I’ll ask and wait for you to say yes.",
      a2: "Agreed. I’ll ask. And I’ll wait for an answer.",
      b1: "You’re right. Next time I’ll check with you and wait until you tell me it’s okay.",
    }, {
      a1: "Хорошо. Я спрошу и дождусь твоего согласия.",
      a2: "Согласен. Буду спрашивать и дожидаться ответа.",
      b1: "Ты права. В следующий раз я сначала спрошу и дождусь твоего согласия.",
    }, { label: 'terms', shot: 'leo-record', goto: 'evening' }),
    say('leo', {
      a1: "I get it. I’ll stay here.",
      a2: "I understand. I won’t follow you out.",
      b1: "I understand. If you want to go, I’ll give you space.",
    }, {
      a1: "Понимаю. Я останусь здесь.",
      a2: "Понимаю. Я не пойду за тобой.",
      b1: "Я понимаю. Если хочешь уйти, я не буду мешать.",
    }, { label: 'space', shot: 'leo-record' }),
    say('narr', {
      a1: "Your phone lights up. Kit is by the club. The studio door is open.",
      a2: "Your phone lights up. Kit is outside the club. The studio door is still open.",
      b1: "A message lights up your phone. Kit’s waiting outside the club, and the studio door is still open.",
    }, {
      a1: "Экран телефона загорается. Кит у клуба. Дверь студии открыта.",
      a2: "Телефон загорается. Кит у клуба. Дверь студии ещё открыта.",
      b1: "На телефоне вспыхивает сообщение. Кит ждёт снаружи клуба, а дверь студии всё ещё открыта.",
    }, { label: 'evening', shot: 'wide' }),
    ask({
      a1: "Where do you want to go tonight?",
      a2: "Where do you want to be tonight?",
      b1: "How do you want to spend the rest of the evening?",
    }, {
      a1: "Куда ты хочешь пойти сегодня вечером?",
      a2: "Где хочешь провести этот вечер?",
      b1: "Как ты хочешь провести остаток вечера?",
    },
      option({
        a1: "Go to Kit behind the club.",
        a2: "Meet Kit behind the club.",
        b1: "Go and see Kit out back, away from the crowd.",
      }, {
        a1: "Пойти к Киту за клуб.",
        a2: "Встретиться с Китом за клубом.",
        b1: "Встретиться с Китом за клубом, подальше от толпы.",
      }, { goto: 'kit-evening', flag: 'camdenEveningKit' }),
      option({
        a1: "Stay here with Leo for a bit.",
        a2: "Stay with Leo a little longer.",
        b1: "Spend a little more time with Leo at the studio.",
      }, {
        a1: "Побыть здесь с Лео ещё немного.",
        a2: "Ещё немного побыть с Лео.",
        b1: "Провести ещё немного времени с Лео в студии.",
      }, { goto: 'leo-evening', flag: 'camdenEveningLeo' }),
      option({
        a1: "Go home. I want some quiet.",
        a2: "Go home. I need a quiet night.",
        b1: "Head home and have a quiet evening to yourself.",
      }, {
        a1: "Пойти домой. Хочу тишины.",
        a2: "Пойти домой. Мне нужен спокойный вечер.",
        b1: "Пойти домой и провести тихий вечер наедине с собой.",
      }, { goto: 'home', flag: 'camdenEveningHome', rel: { ava: 1 } })),
    { ...scene('alley', 'steps', 'The Lantern · Back steps'), label: 'kit-evening' },
    say('kit', {
      a1: "I looked. We’re alone. Can I sit here?",
      a2: "I checked. Nobody’s here. Can I sit beside you?",
      b1: "I’ve checked the alley. It’s just us. Would you mind if I sat next to you?",
    }, {
      a1: "Я посмотрел. Мы одни. Можно я сяду здесь?",
      a2: "Я проверил. Тут никого. Можно сяду рядом?",
      b1: "Я проверил переулок. Мы здесь одни. Ты не против, если я сяду рядом?",
    }, { shot: 'kit-close' }),
    say('narr', {
      a1: "He gives you his hand again. This time he waits.",
      a2: "He holds out his hand like he did the night you met. This time he doesn’t tell you to hurry.",
      b1: "He holds out his hand, just as he did the night you met. This time he lets you take your time.",
    }, {
      a1: "Он снова протягивает тебе руку. На этот раз он ждёт.",
      a2: "Он протягивает руку, как в ночь вашего знакомства. Только теперь не торопит тебя.",
      b1: "Он протягивает руку, как в вечер вашего знакомства. На этот раз он даёт тебе время.",
    }, { shot: 'steps' }),
    ask({
      a1: "What do you want to do?",
      a2: "What feels right?",
      b1: "How close do you want to get to Kit tonight?",
    }, {
      a1: "Что ты хочешь сделать?",
      a2: "Как тебе хочется поступить?",
      b1: "Насколько близко ты хочешь подпустить Кита сегодня вечером?",
    },
      option({
        a1: "Hold his hand.",
        a2: "Take his hand. Stay close.",
        b1: "Take his hand and stay close to him.",
      }, {
        a1: "Взять его за руку.",
        a2: "Взять его за руку и сесть ближе.",
        b1: "Взять его за руку и остаться рядом с ним.",
      }, { goto: 'kit-close', flag: 'camdenKitTrust', rel: { kit: 2 } }),
      option({
        a1: "Sit near him and talk.",
        a2: "Sit beside him. Just talk.",
        b1: "Keep him company and just talk for a while.",
      }, {
        a1: "Сесть рядом и поговорить.",
        a2: "Сесть рядом и просто поговорить.",
        b1: "Составить ему компанию и немного поговорить.",
      }, { goto: 'kit-talk', rel: { kit: 1 } })),
    say('kit', {
      a1: "I’m glad you waited that night. I wanted to ask you then.",
      a2: "I’m glad you waited that first night. I wish I’d asked like this then.",
      b1: "I’m glad you waited for me that first night. Looking back, I wish I’d asked you like this.",
    }, {
      a1: "Я рад, что ты подождала в тот вечер. Я ещё тогда хотел спросить.",
      a2: "Я рад, что ты тогда задержалась. Жаль, что я не попросил тебя остаться вот так.",
      b1: "Я рад, что ты тогда меня подождала. Теперь думаю, стоило ещё в тот вечер спросить тебя вот так.",
    }, { label: 'kit-close', shot: 'kit-close', goto: 'home' }),
    say('kit', {
      a1: "OK. Tell me something about you. No work.",
      a2: "Okay. Tell me one thing that has nothing to do with work.",
      b1: "All right. Tell me something about yourself that has nothing to do with work.",
    }, {
      a1: "Хорошо. Расскажи что-нибудь о себе. Только без работы.",
      a2: "Ладно. Расскажи мне хоть что-нибудь, что не связано с работой.",
      b1: "Ладно. Расскажи мне о себе что-нибудь, совсем далёкое от работы.",
    }, { label: 'kit-talk', shot: 'kit-close', goto: 'home' }),
    { ...fx('camden-leo', 'leo-record'), label: 'leo-evening' },
    goIf('camdenNightLeo', 'old-melody'),
    say('leo', {
      a1: "Can I play you that song? It has no ending yet.",
      a2: "Want to hear the tune I told you about? It still doesn’t have an ending.",
      b1: "Want to hear the tune I mentioned? I still haven’t worked out how it ends.",
    }, {
      a1: "Могу сыграть тебе ту песню? У неё пока нет конца.",
      a2: "Хочешь послушать мелодию, о которой я говорил? У неё до сих пор нет конца.",
      b1: "Хочешь послушать ту мелодию? Я всё ещё не придумал, чем она закончится.",
    }, { shot: 'leo-record', goto: 'leo-choice' }),
    say('leo', {
      a1: "Do you remember the song on the bus? You heard more in it than I did.",
      a2: "Remember the song from the bus? I think you heard it better than I did.",
      b1: "Remember that tune from the bus? I think you picked up on something I missed.",
    }, {
      a1: "Помнишь песню в автобусе? Ты услышала в ней больше, чем я.",
      a2: "Помнишь мелодию из автобуса? По-моему, ты услышала её лучше меня.",
      b1: "Помнишь ту мелодию из автобуса? Кажется, ты уловила в ней то, чего я не заметил.",
    }, { label: 'old-melody', shot: 'leo-record' }),
    { ...ask({ a1: "What do you say to Leo?", a2: "What do you tell Leo?", b1: "How do you want to answer Leo?" }, { a1: "Что ты скажешь Лео?", a2: "Что скажешь Лео?", b1: "Как ты хочешь ответить Лео?" },
      option({
        a1: "Play it again, please. I want to stay with you.",
        a2: "Play it again. I want to be here with you.",
        b1: "Could you play it once more? I’d like to stay here with you a little longer.",
      }, {
        a1: "Сыграй ещё раз, пожалуйста. Я хочу остаться с тобой.",
        a2: "Сыграй ещё раз. Я хочу побыть здесь с тобой.",
        b1: "Можешь сыграть ещё раз? Я хочу ещё немного побыть здесь с тобой.",
      }, { goto: 'leo-close', rel: { leo: 2 }, flag: 'camdenLeoTrust' }),
      option({
        a1: "I like it. Let’s finish another day.",
        a2: "It’s good. Let’s leave the rest for another day.",
        b1: "It sounds good. I’d rather pick this up another day.",
      }, {
        a1: "Мне нравится. Давай закончим в другой день.",
        a2: "Мне нравится. Остальное оставим на другой день.",
        b1: "Хорошо звучит. Я бы хотела продолжить в другой день.",
      }, { goto: 'leo-talk', rel: { leo: 1 } })), label: 'leo-choice' },
    say('leo', {
      a1: "Yes. I have more headphones for you.",
      a2: "I’d like that. I can make room for a second pair of headphones.",
      b1: "I’d love that. Let me set you up with a second pair of headphones.",
    }, {
      a1: "Да. У меня есть ещё одни наушники для тебя.",
      a2: "Мне бы этого хотелось. Места для второй пары наушников хватит.",
      b1: "С удовольствием. Сейчас я подготовлю для тебя вторые наушники.",
    }, { label: 'leo-close', shot: 'leo-record', goto: 'home' }),
    say('leo', {
      a1: "All right. See you another day. Thanks for telling me.",
      a2: "Another day, then. Thanks for telling me what you need.",
      b1: "We can leave it there for tonight. I appreciate you telling me what you need.",
    }, {
      a1: "Хорошо. Увидимся в другой день. Спасибо, что сказала.",
      a2: "Тогда в другой день. Спасибо, что сказала, как тебе лучше.",
      b1: "На сегодня закончим. Спасибо, что сказала, чего хочешь.",
    }, { label: 'leo-talk', shot: 'leo-record' }),
    { ...scene('night', 'wide', 'Camden · 23:54'), label: 'home' },
    { type: 'chat', with: 'sienna', title: 'Voice message · 00:01', msgs: [
      { from: 'sienna', text: {
        a1: "They only play a few of my words.",
        a2: "They keep playing the short version of what I said.",
        b1: "They keep playing my words with the end cut off.",
      }, ru: {
        a1: "Они включают только несколько моих слов.",
        a2: "Они всё время крутят обрезанную версию того, что я сказала.",
        b1: "Они снова и снова включают мои слова, обрезав конец.",
      } },
      { from: 'sienna', text: {
        a1: "Come to Studio 2 tomorrow. I want you to hear the rest.",
        a2: "Come to Studio 2 tomorrow. I want you to hear what came after.",
        b1: "Meet me in Studio 2 tomorrow. There’s more to that message, and I want you to hear it for yourself.",
      }, ru: {
        a1: "Приходи завтра в студию 2. Я хочу, чтобы ты услышала остальное.",
        a2: "Приходи завтра во вторую студию. Хочу, чтобы ты услышала, что было дальше.",
        b1: "Встретимся завтра в студии 2. В сообщении есть продолжение, и я хочу, чтобы ты сама его услышала.",
      } },
    ] },
    end,
  ],
});
