import previous from './c03.js';
import { line, choice, option, word } from './episode.js';

export default {
  id: 'C-04', story: previous.story, title: 'The Friday Signature', part: 'Chapter 4', icon: '📖',
  chars: { ...previous.chars, sam: { name: 'Sam', model: 'men_Casual2', voice: 'bm_fable', color: '#c8d5a9' } },
  rel: previous.rel,
  scenes: {
    puffin: previous.scenes.puffin,
    lighthouse: { loc: 'lighthouse', mood: 'reunion', cast: ['sam', 'kai', 'duncan'] },
    privateMeeting: { loc: 'lighthouse', mood: 'private-reunion', cast: ['sam', 'duncan'] },
  },
  endTitle: 'Room for one more',
  teaser: 'Back at the café, Fiona puts out another cup.',
  teaserRu: 'В кафе Фиона ставит на стол ещё одну чашку.',
  words: {
    envelope: previous.words.envelope, keeper: previous.words.keeper,
    repair: word('repair', 'чинить; ремонт', 'They can ___ the boat.', 'Они могут починить лодку.'),
    stayovernight: word('stay', 'остаться', 'You can ___ another night.', 'Можешь остаться ещё на ночь.'),
  },
  clues: {},
  beats: [
    { type: 'scene', to: 'puffin', shot: 'establish', caption: 'The Puffin · Saturday afternoon' },
    { type: 'branch', flag: 'sharedFerryNote', goto: 'shared' },
    line('fiona', 'Show me the note.', 'Can I see the note? I know why that date was crossed out.', 'Let me see the note. I think I owe you an explanation about that date.', { a1: "Покажи мне записку.", a2: "Могу ли я посмотреть на записку? Я знаю, почему была зачёркнута дата", b1: "Дай мне посмотреть записку. Думаю, что должен объяснить тебе про эту дату" }, { shot: 'fiona', goto: 'date' }),
    line('kai', 'Fiona, we read Sam’s note together.', 'Fiona, we opened Sam’s [envelope] together. Can you tell us about the date?', 'Fiona, we read the note together. Sam wanted someone to ask who changed the ferry date.', { a1: "Фиона, мы вместе читали записку Сэма", a2: "Фиона, мы вместе открыли записку. Можешь рассказать, кто изменил дату?", b1: "Фиона, мы вместе прочитали записку. Сэм хотел, чтобы кто-то спросил, кто изменил дату рейса" }, { label: 'shared', shot: 'kai' }),
    line('fiona', 'I changed it. I got the day wrong.', 'I crossed it out. I wrote down the wrong day for the ferry.', 'It was me. I’d put the wrong date in the book. Sam told Duncan he was staying anyway, so I crossed the entry out.', { a1: "Я изменила. Я ошиблась с днём", a2: "Я зачеркнула запись. Указала неверный день отправления парома.", b1: "Был я. Поставила неправильную дату в книге. Сэм сказал Дункану, что останется, поэтому зачеркнула запись" }, { label: 'date', shot: 'fiona' }),
    line('fiona', 'Duncan says Sam is at the tower.', 'Duncan says Sam came back last night. He’s at the tower until six.', 'Duncan called this morning. Sam signed the book himself last night, and he’ll be at the tower until six.', { a1: "Дункан говорит, что Сэм находится на башне", a2: "Дункан сказал, что Сэм вернулся вчера вечером. Он будет на башне до шести часов по утру.", b1: "Дункан звонил сегодня утром. Сам Сэм подписал книгу вчера вечером, и он будет на башне до шести часов по утру." }, { shot: 'fiona' }),
    choice({ text: 'Do you ask Kai to come?', ru: "Позовёшь Кая с собой?" }, option('Come with me, Kai.', 'Пойдём со мной, Кай.', { goto: 'together', rel: { kai: 1 } }),
      option('I’ll go first. Wait for me here.', 'Я сначала схожу сам. Подожди меня здесь.', { goto: 'alone', rel: { fiona: 1 } })),
    line('kai', 'All right. I’ll let you ask first.', 'I’ll come. You can ask the first question.', 'I’ll come with you. I’ve got questions too, but you can ask yours first.', { a1: "Хорошо. Пусть спросит сначала ты.", a2: "Я приду. Ты можешь задать первый вопрос.", b1: "Я пойду с тобой. У меня тоже есть вопросы, но ты можешь спросить сначала." }, { label: 'together', shot: 'kai' }),
    { type: 'scene', to: 'lighthouse', shot: 'tower', caption: 'Kinloch lighthouse · Before six', goto: 'meeting' },
    line('kai', 'I’ll wait here.', 'All right. I’ll wait at the café.', 'All right. Come and tell me about it when you’re ready.', { a1: "Я останусь здесь.", a2: "Хорошо. Я подожду в кафе.", b1: "Хорошо. Приходи и расскажи мне, когда будет готово." }, { label: 'alone', shot: 'kai' }),
    { type: 'scene', to: 'privateMeeting', shot: 'tower', caption: 'Kinloch lighthouse · Before six' },
    line('sam', 'Yes. I signed the book last night.', 'Yes. That’s my name on the last page. Duncan left a light on for me.', 'It’s my handwriting. Duncan left his little lamp in the window so I could find the steps in the dark.', { a1: "Да. Я подписал книгу вчера вечером.", a2: "Да. Моя фамилия на последней странице. Дункан оставил свет включенным для меня.", b1: "Это мои руки. Дункан оставил свою маленькую лампу у окна, чтобы я мог найти ступеньки в темноте." }, { label: 'meeting', shot: 'sam' }),
    line('sam', 'I stayed to help Duncan.', 'I missed the ferry to help Duncan [repair] his boat. His hands were shaking.', 'I let the ferry go. Duncan couldn’t hold a spanner that week, so I stayed to [repair] his boat and took the next sailing.', { a1: "Я осталась помочь Дункану.", a2: "Я пропустил паром, чтобы помочь Дункану починить лодку. У него дрожали руки.", b1: "Я пропустил паром. Дункан на той неделе даже гаечный ключ не мог держать. Я остался починить его лодку и уехал следующим рейсом." }, { shot: 'sam' }),
    line('sam', 'I could have written a better note.', 'I asked about the date because I thought Fiona had booked another ticket for me. That note made it sound worse, didn’t it?', 'I thought Fiona had changed the booking for me, and I wanted to thank her. I should have left a less mysterious note.', { a1: "Могу быть лучше в записке.", a2: "Я спросил о дате, потому что подумал, что Фиона забронировала для меня ещё один билет. Эта записка выглядела хуже, не так ли?", b1: "Я думал, что Фиона изменила бронирование на мой счёт, и я хотел ей поблагодарить. Я должен был оставить более понятную записку." }, { shot: 'sam' }),
    line('duncan', 'Tea at the café?', 'Fiona said there’s tea at the café, if you can [stay|stayovernight].', 'Fiona said to come down for tea. The last ferry can wait until tomorrow, if you want to [stay|stayovernight].', { a1: "Чай в кафе?", a2: "Фионна сказала, что есть чай в кафе, если ты можешь остаться.", b1: "Фиона зовёт вниз на чай. Если хочешь остаться, паром подождёт до завтра." }, { shot: 'duncan' }),
    { type: 'scene', to: 'puffin', shot: 'fiona', caption: 'The Puffin · Evening' },
    line('fiona', 'I made enough for everyone.', 'Sit down. I made enough tea for everyone.', 'Pull up a chair. I put an extra cup out before I knew whether he’d come.', { a1: "Я сделал достаточно для всех.", a2: "Сядь. Я сделал чай для всех.", b1: "Подвини стул. Я поставил лишний чашку, даже не зная, придет ли он или нет." }, { shot: 'fiona' }),
    { type: 'end' },
  ],
};
