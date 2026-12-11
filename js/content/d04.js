import previous from './d03.js';
import { levels, line, choice, option, word } from './episode.js';

export default {
  id: 'D-04', story: previous.story, title: 'One More Take', part: 'Episode 4', icon: '🎧',
  chars: previous.chars, rel: previous.rel,
  scenes: { studio: previous.scenes.studio },
  endTitle: 'Window Light · Studio version',
  teaser: 'This time, the song leaves the room when you’re ready.',
  teaserRu: 'На этот раз песня выйдет из студии, когда вы будете готовы.',
  words: {
    take: previous.words.take, credited: previous.words.credited, leak: previous.words.leak,
    access: word('access', 'доступ', 'Remove ___ to the old folder.', 'Закрой доступ к старой папке.'),
  },
  clues: {},
  beats: [
    { type: 'scene', to: 'studio', shot: 'establish', reset: true, caption: 'Studio 2 · Right after the second clip' },
    line('kit', 'That pause is ours.', 'We only put that pause into the second [take]. How did it get out?', 'We only put that pause into the new [take] a minute ago. Let’s hear both versions before we call anyone.', { a1: "Эта пауза — наша.", a2: "Эту паузу мы добавили только во втором дубле. Как она попала в сеть?", b1: "Мы добавили эту паузу только в новый кусок минуту назад. Давай послушаем оба варианта, прежде чем звонить кому-то." }, { shot: 'kit-studio' }),
    { type: 'task', who: 'leo', shot: 'desk', targets: ['fader'], steps: [
      { do: 'fader', text: levels('Move the gold control up. Listen to both versions.', 'Push up the gold fader to compare the two takes.', 'Push up the gold fader to compare the two takes.'),
        ru: levels('Подними золотой регулятор. Послушай обе версии.', 'Подними золотой фейдер, чтобы сравнить два дубля.', 'Подними золотой фейдер, чтобы сравнить два дубля.') },
    ] },
    { type: 'fx', fx: 'demo' },
    line('leo', 'Take one keeps moving.', 'The notes in the first [take] come one after another.', 'On the first take there’s almost no gap after the second note. Now listen to the one from today.', { a1: "Первый дубль идёт дальше без паузы.", a2: "Звуки в первом куске идут один за другим.", b1: "В первом варианте после второго аккорда почти нет паузы. Теперь послушай тот, что из сегодняшнего дня." }, { shot: 'desk' }),
    { type: 'fx', fx: 'second-take' },
    { type: 'decode', mode: 'word', who: 'leo', shot: 'desk', text: 'The new take has a longer {pause}.', ru: 'В новом дубле пауза длиннее.', options: ['pause', 'verse', 'title'] },
    line('leo', 'Look. The review folder is still open to guests.', 'The tablet saved both takes in the review folder. The press link still has [access].', 'There it is. The tablet sends each new take to the old review folder. The link we gave the press still has [access].', { a1: "Смотри. Папка с обзорами всё ещё открыта на визитах.", a2: "Планшет сохранил оба варианта в папке с обзорами. Ссылка для прессы по-прежнему доступна.", b1: "Там она — планшет отправляет каждый новый кусок старой папке с обзорами. Ссылку, которую мы дали прессе, всё ещё можно открыть." }, { shot: 'leo' }),
    { type: 'chat', with: 'dana', title: 'Studio 2 · Review link', msgs: [
      { from: 'dana', text: 'I checked with the reporter. They opened the same old link both times.', ru: 'Я уточнила у журналиста. Оба раза он открыл одну и ту же старую ссылку.' },
      { from: 'dana', text: 'I’ve closed the link. The next version stays in the studio until you say it’s ready.', ru: 'Я закрыла ссылку. Следующая версия останется в студии, пока вы не скажете, что готовы.' },
    ] },
    line('kit', 'Shall we play it from the top?', 'Let’s play it from the top. The whole song, just for us.', 'How about one from the top, all the way through? Just for the people in this room.', { a1: "А что если начнём с начала?", a2: "Давай начнём с самого начала. Всё песню — только для нас.", b1: "Как проиграть с самого начала до конца? Только для людей в этой комнате." }, { shot: 'kit-studio' }),
    { type: 'branch', flag: 'camdenLyricQuiet', goto: 'quiet' },
    line('kit', 'Leave the light on. We can find our way back.', 'Leave the light on. We can find our way back.', 'Leave the light on. We can find our way back.', 'Оставь свет включённым. Мы сможем найти дорогу обратно.', { shot: 'kit-studio', goto: 'play' }),
    line('kit', 'Leave the light on. I’ll meet you in the quiet.', 'Leave the light on. I’ll meet you in the quiet.', 'Leave the light on. I’ll meet you in the quiet.', 'Оставь свет включённым. Я встречу тебя в тишине.', { shot: 'kit-studio', label: 'quiet' }),
    { type: 'fx', fx: 'window-light', label: 'play' },
    choice({ text: 'What do you tell Kit after the song?', ru: "Что скажешь Киту после песни?" }, option('Keep my line and put my name in the credits.', 'Оставь мою строчку и укажи меня в авторах.', { goto: 'credits', rel: { kit: 1 } }),
      option('Let me hear the finished version before we decide.', 'Дай сначала услышать готовую версию.', { goto: 'wait' })),
    line('kit', 'Deal. Let’s put both names on the song.', 'Deal. We’ll both be [credited] on the studio version.', 'Deal. Both names on the studio version. I’ll bring you the artwork before it goes out.', levels('Договорились. Укажем оба имени рядом с песней.', 'Договорились. На студийной версии нас обоих укажут в авторах.', 'Договорились. На студийной версии будут оба имени. Покажу тебе обложку до выпуска.'), { shot: 'kit-studio', label: 'credits', goto: 'lights' }),
    line('kit', 'All right. We’ll listen together.', 'All right. You get to hear the finished version first.', 'All right. We can listen to the finished mix together and decide when you’re ready.', { a1: "Хорошо, мы послушаем вместе.", a2: "Ладно, ты услышишь завершённую версию первым.", b1: "Хорошо. Послушаем готовую версию вместе и решим, когда ты будешь готова." }, { shot: 'kit-studio', label: 'wait' }),
    line('narr', 'Leo saves the song. You leave the light on.', 'Leo saves the track. On the way out, you leave the studio light on.', 'Leo saves the track under its own name. As you go, you leave the little light above the desk on.', { a1: "Лео сохранил песню. Ты оставляешь свет включённым.", a2: "Лео спасает трек. По дороге из студии ты оставляешь свет включенным на рабочем столе.", b1: "Лео спасает трек под своим именем. По пути к выходу ты оставляешь маленький свет над столом включенными." }, { label: 'lights', shot: 'wide' }),
    { type: 'end' },
  ],
};
