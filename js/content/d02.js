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

export default camden(2, 'Nine in the Morning', 'Try my chorus', 'Three people in the studio. What leaves the room?', 'В студии трое. Кто вынесет запись наружу?', {
  scenes: ['office', 'night'],
  words: { chorus: camdenWords.chorus, permission: camdenWords.permission },
  clues: { brief: proposal, coffeeNote },
  beats: [
    scene('office', 'wide', 'Tidewater Records · 09:00'),
    say('dana', 'Right on time. Sit down.', 'Ровно вовремя. Садись.', { shot: 'dana' }),
    goIf('tookHand', 'hand'),
    say('dana', 'They saw you next to Kit. The story is already bigger than the photo.', 'Они увидели тебя рядом с Китом. Слух уже громче самого снимка.', { shot: 'dana', goto: 'offer' }),
    say('dana', 'They saw you hold his hand. No one asked why.', 'На фото ты держишь Кита за руку. Никто даже не спросил почему.', { label: 'hand', shot: 'dana' }),
    clue('brief', 'offer'),
    beat('dana', 'I want you at Kit’s acoustic session. And one photo together.', 'Help with Kit’s acoustic session. We’d like one photo together while the story is still fresh.', 'I can put you on the acoustic session. In return, I’d like one photo and for you to leave the dating story alone for now.', levels('Помоги с акустической сессией Кита. И сделайте одно совместное фото.', 'Помоги с акустической сессией Кита. Мы хотим сделать одно совместное фото, пока все ещё обсуждают эту историю.', 'Я могу взять тебя на акустическую сессию. Взамен хочу один снимок и чтобы ты пока не опровергала слух о романе.'), { shot: 'dana' }),
    fx('kit', 'wide'),
    say('kit', 'The session and the photo are two different things. You get to say yes to one.', 'Сессия и фото — две разные вещи. Ты можешь согласиться только на одно.', { shot: 'kit-close' }),
    ask('What do you agree to?', 'На что согласишься?',
      option('One photo. Ask me before you post it.', 'Одно фото. Спросите меня перед публикацией.', { goto: 'photo', flag: 'camdenOnePhoto', rel: { kit: 1 } }),
      option('I want the session. No photo.', 'Я хочу работать на сессии. Без фото.', { goto: 'studio-only', flag: 'camdenStudioOnly' }),
      option('I’m leaving. You can call me about the work.', 'Я ухожу. По работе можете позвонить.', { goto: 'leave', flag: 'camdenWalkedOut' })),
    say('dana', 'One photo, and nothing goes out without your [permission]. I’ll put it in writing.', 'Одно фото. Без твоего разрешения мы ничего не выложим. Я зафиксирую это письменно.', { label: 'photo', shot: 'dana', goto: 'note' }),
    say('dana', 'Fine. Studio only. I still need someone who can listen.', 'Ладно, только студия. Мне всё равно нужен человек, который умеет слушать.', { label: 'studio-only', shot: 'dana', goto: 'note' }),
    say('dana', 'Wait. Come tomorrow for the sound check. That part of the offer stands.', 'Подожди. Приходи завтра на проверку звука. Эта часть предложения в силе.', { label: 'leave', shot: 'dana' }),
    say('narr', 'Dana steps out. Kit turns the page over and slides it towards you.', 'Дана выходит. Кит переворачивает лист и пододвигает его к тебе.', { label: 'note', shot: 'kit-close' }),
    button('narr', 'coffeeNote', 'coffeeNote', 'Turn over the note.', 'Переверни записку.'),
    clue('coffeeNote'),
    ask('What do you write back?', 'Что напишешь в ответ?',
      option('Only if you buy the coffee.', 'Только если ты угощаешь.', { goto: 'coffee', flag: 'camdenCoffeeFlirt', rel: { kit: 2 } }),
      option('Ask me when all this is over.', 'Спроси, когда всё это закончится.', { goto: 'later', rel: { kit: 1 } }),
      option('Let’s just work together.', 'Давай просто работать вместе.', { goto: 'work' })),
    say('kit', 'Deal. And I’ll wear something dark.', 'Договорились. И надену что-нибудь тёмное.', { label: 'coffee', shot: 'kit-close', goto: 'night' }),
    say('kit', 'All right. I can wait.', 'Ладно. Я подожду.', { label: 'later', shot: 'kit-close', goto: 'night' }),
    say('kit', 'Okay. See you in the studio.', 'Хорошо. Увидимся в студии.', { label: 'work', shot: 'kit-close' }),
    { ...scene('night', 'wide', 'Camden · 22:41'), label: 'night' },
    say('ava', 'Headphones? I’ve got tea. You’ve got that look again.', 'В наушниках? У меня чай. А у тебя опять это лицо.', { shot: 'ava' }),
    { type: 'chat', with: 'kit', title: '22:42', msgs: [
      { from: 'kit', text: 'Here’s the demo for tomorrow. The start is rough.', ru: 'Вот демо на завтра. Начало пока сырое.' },
      { from: 'kit', text: 'Listen from the very start, before I come in.', ru: 'Послушай с самого начала, до того как я вступлю.' },
    ] },
    say('sienna', 'Try my [chorus]. I think it fits your voice.', 'Попробуй мой припев. Мне кажется, он подходит твоему голосу.'),
    fx('camden-piano'),
    say('ava', 'Wait. That’s Sienna, right?', 'Подожди. Это Сиенна, да?', { shot: 'ava' }),
    end,
  ],
});
