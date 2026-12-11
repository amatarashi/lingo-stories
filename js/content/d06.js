import { levels } from './episode.js';
import { ask, beat, button, camden, camdenWords, clue, end, goIf, option, say, scene } from './camden.js';

export default camden(6, 'Listen to the End', 'Kit Rowe · Approved', {
  a1: "Kit goes on air tomorrow. What will he say?",
  a2: "Tomorrow, Kit has to decide what he’ll say on air.",
  b1: "Kit has until tomorrow’s broadcast to decide what he’s going to say.",
}, {
  a1: "Кит завтра выйдет в эфир. Что он скажет?",
  a2: "Завтра Киту придётся решить, что он скажет в эфире.",
  b1: "До завтрашнего эфира Киту нужно решить, что он скажет.",
}, {
  scenes: ['booth', 'office'],
  words: { chorus: camdenWords.chorus, credit: camdenWords.credit, draft: camdenWords.draft },
  clues: {
    shortMemo: { icon: '🎙️', title: 'The cut', who: 'sienna', doc: 'EDIT · 00:02', audioText: 'Take me out.',
      text: {
        a1: "“Take me out.”",
        a2: "The clip ends after “Take me out.”",
        b1: "“Take me out.” The edit stops there.",
      }, ru: {
        a1: "«Уберите меня».",
        a2: "Отрывок заканчивается словами «Уберите меня».",
        b1: "«Уберите меня». На этом отрывок обрывается.",
      } },
    fullMemo: { icon: '🎙️', title: 'The full voice message', who: 'sienna', doc: 'ORIGINAL · FULL MESSAGE',
      text: levels('Take me out of the ad. Keep my name on the song. I wrote the [chorus].',
        'Take me out of the ad. Cut my voice, but keep my name on the song. I wrote the [chorus].',
        'Take me out of the ad. I mean my voice in the promo. I still want a writing [credit] for the [chorus].'),
      ru: levels('Уберите меня из рекламы. Оставьте моё имя в песне. Я написала припев.',
        'Уберите меня из рекламы. Вырежьте мой голос, но оставьте моё имя среди авторов песни. Я написала припев.',
        'Уберите меня из рекламы. Я имею в виду мой голос в ролике. Я по-прежнему хочу, чтобы меня указали автором припева.') },
    signedBrief: { icon: '🗂️', title: 'The approved announcement', doc: 'TIDEWATER · LIVE ANNOUNCEMENT\nCHORUS: KIT + THE CAMDEN GIRL\nAPPROVED · KIT ROWE',
      text: levels('It says you and Kit wrote the [chorus]. Kit signed it.',
        'The announcement says you wrote the [chorus] together after you met. Kit signed it.',
        'The approved script says the [chorus] came out of your first night together. At the bottom is Kit’s approval. It’s dated before the studio session.'),
      ru: levels('Тут написано, что припев придумали вы с Китом. Кит подписал лист.',
        'В анонсе сказано, что вы написали припев вместе после знакомства. Кит его подписал.',
        'По утверждённому сценарию припев появился после вашей первой встречи. Внизу своё согласие поставил Кит. Дата стоит до студийной сессии.') },
  },
  beats: [
    scene('booth', 'sienna-booth', 'Studio 2 · The next morning'),
    say('sienna', {
      a1: "Kit thinks I left the song. He didn’t hear the last part.",
      a2: "Kit thinks I left the song. He never heard me finish the sentence.",
      b1: "Kit thinks I pulled out of the song because he only heard the first half of what I said.",
    }, {
      a1: "Кит думает, что я отказалась от песни. Он не слышал конец фразы.",
      a2: "Кит думает, что я отказалась от песни. Он так и не услышал меня до конца.",
      b1: "Кит думает, что я отказалась от песни, потому что услышал только первую половину моей фразы.",
    }, { shot: 'sienna-booth' }),
    say('leo', {
      a1: "There are two files. One is short. One is Sienna’s full message. Play the short one first.",
      a2: "Two files. The label’s cut and the voice message Sienna kept. Let’s start with the cut.",
      b1: "We’ve got the label’s edit and the original voice message Sienna kept. Let’s hear the edited one first.",
    }, {
      a1: "Тут два файла. Один короткий. В другом полное сообщение Сиенны. Сначала включи короткий.",
      a2: "Два файла. Версия лейбла и голосовое, которое сохранила Сиенна. Начнём с обрезанного.",
      b1: "У нас есть версия лейбла и исходное голосовое, которое сохранила Сиенна. Сначала послушаем монтаж.",
    }, { shot: 'leo-record' }),
    button('leo', 'takes', 'takeA', {
      a1: "Press A to hear the short clip.",
      a2: "Press A for the cut.",
      b1: "Press A to play the label’s edited clip.",
    }, {
      a1: "Нажми A, чтобы услышать короткий отрывок.",
      a2: "Нажми A, чтобы включить обрезанную версию.",
      b1: "Нажми A, чтобы воспроизвести отрывок в монтаже лейбла.",
    }, ['takeB']),
    clue('shortMemo'),
    button('leo', 'takes', 'takeB', {
      a1: "Press B to hear it all.",
      a2: "Press B for the whole message.",
      b1: "Press B to play the full voice message.",
    }, {
      a1: "Нажми B, чтобы услышать всё.",
      a2: "Нажми B, чтобы включить сообщение целиком.",
      b1: "Нажми B, чтобы воспроизвести голосовое сообщение целиком.",
    }, ['takeA']),
    clue('fullMemo'),
    { type: 'decode', mode: 'word', who: 'leo', shot: 'takes',
      text: levels('She asked them to remove her {voice}.', 'Sienna asked them to remove her {voice} from the ad.', 'Her request was about her {voice} in the promo.'),
      ru: levels('Она попросила убрать свой голос.', 'Сиенна попросила убрать её голос из рекламы.', 'Её просьба касалась только голоса в рекламном ролике.'),
      options: ['name', 'voice', 'song'] },
    say('sienna', {
      a1: "If you want to play it for someone, tell me who. Ask me first, OK?",
      a2: "If anyone else hears it, I want to know who. Will you ask me first?",
      b1: "I want to know exactly who gets to hear this. Will you check with me before you share it?",
    }, {
      a1: "Если захочешь кому-то это включить, скажи мне кому. Сначала спроси меня, хорошо?",
      a2: "Если кто-то ещё это услышит, я хочу знать кто. Сначала спросишь меня?",
      b1: "Я хочу знать, кто именно услышит эту запись. Спросишь меня, прежде чем кому-то её дать?",
    }, { shot: 'sienna-booth' }),
    ask({
      a1: "Who should we talk to?",
      a2: "Who do you suggest talking to?",
      b1: "Who do you think should hear about this first?",
    }, {
      a1: "С кем нам поговорить?",
      a2: "С кем предлагаешь поговорить?",
      b1: "Как ты думаешь, кому стоит рассказать об этом в первую очередь?",
    },
      option({
        a1: "We can talk to Dana together.",
        a2: "Let’s talk to Dana together.",
        b1: "I’ll go with you if you want to speak to Dana.",
      }, {
        a1: "Мы можем вместе поговорить с Даной.",
        a2: "Давай поговорим с Даной вместе.",
        b1: "Я пойду с тобой, если ты хочешь поговорить с Даной.",
      }, { goto: 'together', flag: 'camdenSiennaTogether', rel: { sienna: 2 } }),
      option({
        a1: "Can we tell Kit now?",
        a2: "Can we tell Kit first?",
        b1: "What if we speak to Kit before we go to Dana?",
      }, {
        a1: "Мы можем рассказать Киту сейчас?",
        a2: "Можем сначала сказать Киту?",
        b1: "А если сначала поговорить с Китом и потом пойти к Дане?",
      }, { goto: 'tell-kit', flag: 'camdenSiennaKit', rel: { sienna: 1 } }),
      option({
        a1: "It’s your choice. I’ll wait.",
        a2: "You choose. I can wait.",
        b1: "I can wait while you decide what you want to do.",
      }, {
        a1: "Тебе решать. Я подожду.",
        a2: "Решай сама. Я могу подождать.",
        b1: "Я подожду, пока ты решишь, как хочешь поступить.",
      }, { goto: 'wait', flag: 'camdenSiennaWait', rel: { sienna: 2 } })),
    say('sienna', {
      a1: "Yes. Come with me. I’ll play it.",
      a2: "Yes. Come with me. Let me play it myself.",
      b1: "All right, come with me. I want to be the one who plays it for her.",
    }, {
      a1: "Да. Пойдём со мной. Я включу запись.",
      a2: "Да. Пойдём со мной. Я сама включу запись.",
      b1: "Хорошо, пойдём со мной. Я хочу сама включить ей запись.",
    }, { label: 'together', shot: 'sienna-booth', goto: 'office' }),
    { type: 'chat', label: 'tell-kit', with: 'kit', title: 'Studio 2', msgs: [
      { from: 'kit', text: {
        a1: "I got the full message from Sienna. Now I know what they left out.",
        a2: "Sienna sent the full message. So that’s what they cut.",
        b1: "Sienna sent me the original voice message. Now I can hear exactly where they cut it off.",
      }, ru: {
        a1: "Сиенна прислала мне всё сообщение. Теперь понятно, что вырезали.",
        a2: "Сиенна прислала сообщение целиком. Так вот что они вырезали.",
        b1: "Сиенна прислала исходное голосовое. Теперь я слышу, где именно его обрезали.",
      } },
      { from: 'kit', text: {
        a1: "Look at what Dana wants me to say.",
        a2: "You need to see the announcement Dana put in front of me.",
        b1: "You should see the announcement Dana’s expecting me to read out.",
      }, ru: {
        a1: "Посмотри, что Дана хочет, чтобы я сказал.",
        a2: "Тебе нужно увидеть анонс, который Дана положила передо мной.",
        b1: "Тебе стоит увидеть объявление, которое Дана ждёт, что я зачитаю.",
      } },
    ], goto: 'office' },
    say('sienna', {
      a1: "Thanks. I’ll talk to Dana. See you in her office in ten minutes.",
      a2: "Thank you. I’ll talk to Dana first. Meet me at her office in ten.",
      b1: "Thank you. I need to speak to Dana first. Can you meet me at her office in ten minutes?",
    }, {
      a1: "Спасибо. Я поговорю с Даной. Увидимся у неё через десять минут.",
      a2: "Спасибо. Сначала я поговорю с Даной. Встретимся у её кабинета через десять минут.",
      b1: "Спасибо. Мне нужно сначала поговорить с Даной. Встретимся у неё в кабинете через десять минут?",
    }, { label: 'wait', shot: 'sienna-booth' }),
    { ...scene('office', 'dana', 'Tidewater · Dana’s office'), label: 'office', reset: 'approval' },
    goIf('camdenSiennaTogether', 'first-word'),
    say('dana', {
      a1: "Sienna spoke to me. Please read the page on the desk first.",
      a2: "I heard from Sienna. Before you say anything, read the page on the desk.",
      b1: "Sienna’s already been in touch. Before we discuss it, I need you to read the page on the desk.",
    }, {
      a1: "Сиенна со мной поговорила. Пожалуйста, сначала прочитайте лист на столе.",
      a2: "Сиенна уже со мной связалась. Прежде чем что-то говорить, прочитай лист на столе.",
      b1: "Сиенна уже со мной связалась. Прежде чем мы это обсудим, прочитайте лист на столе.",
    }, { shot: 'dana', goto: 'find' }),
    say('sienna', {
      a1: "You can hear what I asked for. Play all of it, Dana.",
      a2: "You can hear exactly what I asked for. Play the whole thing, Dana.",
      b1: "The full message makes it clear what I was asking for. Play it from start to finish, Dana.",
    }, {
      a1: "Там слышно, о чём я просила. Дана, включи всё сообщение.",
      a2: "На записи слышно, о чём я просила. Прослушай её целиком, Дана.",
      b1: "В полном сообщении понятно, чего я просила. Дана, включи его от начала до конца.",
    }, { label: 'first-word', shot: 'sienna-office' }),
    say('dana', {
      a1: "I understand. Both of you, look at the page on the desk.",
      a2: "I heard you. There’s something on the desk you both need to read.",
      b1: "I hear you. But there’s a page on the desk that I need both of you to read.",
    }, {
      a1: "Я понимаю. Посмотрите обе на лист на столе.",
      a2: "Я услышала. Вы обе должны кое-что прочитать. Это на столе.",
      b1: "Я тебя услышала. Но мне нужно, чтобы вы обе прочитали лист на столе.",
    }, { shot: 'dana' }),
    { ...button('narr', 'signedBrief', 'signedBrief', {
      a1: "Take the page from the desk.",
      a2: "Pick up the approved page.",
      b1: "Pick up the page that’s been approved for the announcement.",
    }, {
      a1: "Возьми лист со стола.",
      a2: "Возьми утверждённый анонс.",
      b1: "Возьми лист с утверждённым текстом объявления.",
    }), label: 'find' },
    clue('signedBrief'),
    beat('dana', 'That isn’t a [draft]. Kit said yes.', 'It isn’t a [draft]. Kit approved it before you went into the studio.', 'That isn’t a [draft]. By the time you sat down at the desk with Leo, Kit had already signed off on that story.', levels('Это не черновик. Кит согласился.', 'Это не черновик. Кит утвердил его ещё до вашей студийной сессии.', 'Это не черновик. К тому моменту, когда ты села за пульт с Лео, Кит уже согласовал эту версию истории.'), { shot: 'dana' }),
    say('narr', {
      a1: "You remember his note on the back. “Can I ask you for coffee myself?”",
      a2: "You remember what he wrote on the back of the page: What if I ask you for coffee myself?",
      b1: "You think back to what he wrote on the reverse side: “What if I invited you for coffee myself?”",
    }, {
      a1: "Ты вспоминаешь его записку на обороте. «Могу я сам позвать тебя на кофе?»",
      a2: "Ты вспоминаешь, что он написал на обороте листа: «А если я сам позову тебя на кофе?»",
      b1: "Ты вспоминаешь, что он написал на обороте. «А что, если я сам приглашу тебя на кофе?»",
    }),
    { type: 'chat', with: 'kit', title: '09:27', msgs: [
      { from: 'kit', text: {
        a1: "Can we talk before the show?",
        a2: "Can we talk before I go on air?",
        b1: "Could we have a word before I’m on the air?",
      }, ru: {
        a1: "Можем поговорить до эфира?",
        a2: "Можем поговорить до того, как я выйду в эфир?",
        b1: "Можем перекинуться парой слов, прежде чем я выйду в эфир?",
      } },
    ] },
    end,
  ],
});
