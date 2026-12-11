import { levels, word } from './episode.js';
import { answer, ask, chapter, clue, message, say, scene } from './kinloch.js';

const room = { loc: 'room', mood: 'photograph', cast: [] };
const photo = 'assets/posters/kinloch-photograph.png';

function sendPhoto(to, label, reply, followUp, goto) {
  return {
    type: 'chat', with: to, title: 'The photograph', label, goto,
    msgs: [
      { reply: [{
        ...answer(['Send the photo.', 'Send the photo and ask about it.', 'Send a copy and ask what they remember.'],
          ['Отправить фото.', 'Отправить фото и спросить о нём.', 'Отправить копию и спросить, что собеседник помнит.']),
        image: { src: photo, alt: 'Старая фотография друзей у маяка' },
      }] },
      reply,
      followUp,
    ],
  };
}

export default chapter(4, 'The Photograph', { room }, [
  scene('room', 'desk', 'Your room · Saturday morning'),
  say('narr', 'desk',
    ['You find the red book. Look around the desk.', 'There’s a red book on the desk, just as Priya said. Look at what’s next to it.', 'Priya was right about the red book. Before you open it, take a look at the things someone left beside it.'],
    ['Вот красная книга. Осмотри стол.', 'На столе лежит красная книга, как и сказала Прия. Посмотри, что рядом.', 'Прия не ошиблась насчёт красной книги. Прежде чем открыть её, посмотри на вещи, которые кто-то оставил рядом.']),
  { type: 'explore', clues: ['festivalCard', 'redBook'], need: ['festivalCard', 'redBook'], views: ['desk'], countLabel: 'Предметы', doneToast: '📷 Найдена фотография',
    hint: levels('Look at the card and the red book.', 'Examine the card and the book on the desk.', 'Look over the old card and check inside the cover of the red book.'),
    hintRu: levels('Осмотри открытку и красную книгу.', 'Рассмотри открытку и книгу на столе.', 'Рассмотри старую открытку и загляни под обложку красной книги.') },
  { type: 'fx', fx: 'showPhoto', shot: 'redBook' },
  say('narr', 'photograph',
    ['A photo falls out. You see Kai and Priya.', 'A photograph slips out. You recognise Kai and Priya standing with someone at the lighthouse.', 'A print slides out from behind the cover. You recognise Kai and Priya beside a third person, with the lighthouse behind them.'],
    ['Из книги выпадает фото. Ты видишь Кая и Прию.', 'Из книги выскальзывает фотография. На ней Кай и Прия стоят с кем-то у маяка.', 'Из-под обложки выскальзывает снимок. Ты узнаёшь Кая и Прию рядом с третьим человеком. За ними маяк.']),
  { type: 'task', who: 'narr', shot: 'photograph', targets: ['photograph'], steps: [{
    do: 'photograph', sound: 'click',
    text: levels('Turn the photo over.', 'Tap the photograph to turn it over.', 'Turn the photograph over to see if someone wrote on the back.'),
    ru: levels('Переверни фото.', 'Нажми на фотографию, чтобы её перевернуть.', 'Переверни фотографию и проверь, есть ли надпись на обороте.'),
  }] },
  clue('photoBack'),
  { type: 'decode', who: 'narr', mode: 'word', shot: 'photoBack',
    text: levels('The {light} is on.', 'If the {light} is on, wait by the side door.', 'The note uses the {light} as a signal to wait by the side door.'),
    ru: levels('Свет горит.', 'Если горит свет, жди у боковой двери.', 'В записке свет служит сигналом ждать у боковой двери.'),
    options: ['light', 'book', 'boat'],
  },
  ask(
    ['Who gets the photo?', 'Who do you send the photograph to?', 'Who do you trust with a copy of the photograph?'],
    ['Кому отправишь фото?', 'Кому ты отправишь фотографию?', 'Кому ты доверишь копию снимка?'],
    answer(['Send it to Kai.', 'Send it to Kai and ask who’s there.', 'Ask Kai who’s standing beside him in the picture.'],
      ['Отправить Каю.', 'Отправить Каю и спросить, кто на снимке.', 'Спросить Кая, кто стоит рядом с ним на фото.'], { goto: 'kai-photo', rel: { kai: 1 } }),
    answer(['Send it to Priya.', 'Send it to Priya and ask why she hid it.', 'Ask Priya why she wanted you to see the picture.'],
      ['Отправить Прие.', 'Отправить Прие и спросить, зачем она спрятала снимок.', 'Спросить Прию, зачем она хотела показать тебе фотографию.'], { goto: 'priya-photo', rel: { priya: 1 } })),
  sendPhoto('kai', 'kai-photo',
    message('kai',
      ['That’s Sam in the middle. I remember this day.', 'That’s Sam in the middle. He always stood between us in photos.', 'The one between Priya and me is Sam. He always stood in the middle, even when he pretended he didn’t want to be in the picture.'],
      ['Посередине Сэм. Я помню тот день.', 'Посередине Сэм. На фото он всегда стоял между нами.', 'Между мной и Прией стоит Сэм. Он всегда вставал в середину, даже когда делал вид, что не хочет фотографироваться.']),
    message('kai',
      ['We went to the lighthouse to record our voices. The original was a recording.', 'We recorded interviews at the lighthouse. “The original” might be the first recording.', 'We went there to record interviews for college. When Sam wrote “the original”, I think he meant our first recording.'],
      ['Мы ходили к маяку записывать голоса. Оригинал был аудиозаписью.', 'Мы записывали у маяка интервью. «Оригинал» может означать первую запись.', 'Мы ходили туда записывать интервью для колледжа. Думаю, под «оригиналом» Сэм имел в виду самую первую запись.']),
    'college'),
  sendPhoto('priya', 'priya-photo',
    message('priya',
      ['The one in the middle is Sam. It was his book.', 'Sam’s the one in the middle. The book was his. I left it there after he went away.', 'The one in the middle is Sam. It was his book, and I put it back in the room after he left. I thought he’d come for it.'],
      ['Посередине Сэм. Это его книга.', 'Посередине Сэм. Книга была его. Я оставила её там после его отъезда.', 'Посередине Сэм. Книга его. Когда он уехал, я вернула её в комнату. Думала, он за ней придёт.']),
    message('priya',
      ['Fiona took that photo. She knows which door he meant.', 'Fiona took the photo. The side door is at the lighthouse. Ask her how to get there.', 'Fiona was behind the camera. The note means the side door at the lighthouse. She knows the way there better than any of us.'],
      ['Фото сделала Фиона. Она знает, какую дверь он имел в виду.', 'Снимок сделала Фиона. Боковая дверь у маяка. Спроси у неё, как туда дойти.', 'За камерой была Фиона. В записке говорится о боковой двери маяка. Фиона лучше всех знает, как туда добраться.'])),
  say('narr', 'desk',
    ['A message from college arrives. Your first project is “Harbour Voices”. That name is on the old card.', 'An email arrives from the college. Your group project is called “Harbour Voices”. You look back at the card on the desk. Same name.', 'Your college sends the details of Monday’s group project. You reach for the old card. It has the same project name printed across the top.'],
    ['Приходит сообщение из колледжа. Твой первый проект называется «Голоса гавани». Это название на старой открытке.', 'Приходит письмо из колледжа. Ваш групповой проект называется «Голоса гавани». Смотришь на открытку. Там то же название.', 'Колледж присылает детали группового проекта на понедельник. Ты тянешься к старой открытке. Вверху на ней напечатано то же название.'], { label: 'college' }),
  say('narr', 'festivalCard',
    ['One more line: “You are using last year’s files.”', 'At the bottom it says your group has been given last year’s project files.', 'Then you read the last line. Your group will be working from the project archive left by last year’s students.'],
    ['Ещё одна строка: «Вы работаете с прошлогодними файлами».', 'Внизу сказано, что вашей группе передали файлы прошлогоднего проекта.', 'Потом читаешь последнюю строку. Ваша группа будет работать с архивом проекта, который оставили прошлогодние студенты.']),
  { type: 'end' },
], {
  endTitle: 'Bring the original',
  teaser: levels('What files will you find on Monday?', 'On Monday you’ll see the files from Sam’s project.', 'On Monday, the college is giving you access to what Sam’s group left behind. What will still be there?'),
  teaserRu: levels('Какие файлы ты найдёшь в понедельник?', 'В понедельник ты увидишь файлы проекта Сэма.', 'В понедельник колледж даст тебе доступ к тому, что оставила группа Сэма. Что ещё сохранилось?'),
  words: { original: word('original', 'оригинал, исходная версия', 'Bring the ___, please.', 'Принеси оригинал, пожалуйста.') },
  clues: {
    festivalCard: {
      icon: '🎫', title: 'The old card', doc: 'HARBOUR VOICES\nCOLLEGE PROJECT · LAST AUTUMN',
      text: levels('The card says “Harbour Voices”. It is from last year.', '“Harbour Voices” was a college project last autumn.', 'The card announces a college project from the previous autumn, called “Harbour Voices”.'),
      ru: levels('На открытке написано «Голоса гавани». Она с прошлого года.', '«Голоса гавани» были проектом колледжа прошлой осенью.', 'На открытке объявление о проекте колледжа «Голоса гавани», который проходил прошлой осенью.'),
    },
    redBook: {
      icon: '📕', title: 'The red book',
      text: levels('The book has an S inside. Something is under the cover.', 'There’s an S inside the book. A piece of photo paper sticks out from the cover.', 'A small S is written inside the cover. You can just see the white edge of a photograph tucked behind it.'),
      ru: levels('В книге есть буква S. Под обложкой что-то лежит.', 'Внутри книги буква S. Из-под обложки торчит край фотобумаги.', 'На внутренней стороне обложки маленькая S. Из-за обложки выглядывает белый край фотографии.'),
    },
    photoBack: {
      icon: '📷', title: 'The back of the photo', doc: 'FRIDAY\nIF THE LIGHT IS ON, WAIT BY THE SIDE DOOR.\nBRING THE ORIGINAL.\nS.',
      text: levels('Friday. Wait at the side door if the light is on. Bring the [original].', 'A note signed S. says to wait at the side door on Friday if the light is on, and to bring the [original].', 'In faded ink, S. says to wait by the side door on Friday if the light is still on. The last line asks for the [original].'),
      ru: levels('Пятница. Жди у боковой двери, если горит свет. Принеси оригинал.', 'Автор с подписью S. просит в пятницу ждать у боковой двери, если горит свет, и принести оригинал.', 'Выцветшими чернилами написано, что в пятницу надо ждать у боковой двери, если свет ещё горит. В последней строке автор с подписью S. просит принести оригинал.'),
    },
  },
});
