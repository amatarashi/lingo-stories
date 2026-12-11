import previous, { harborCast } from './b04.js';
import { levels, line, choice, option, word } from './episode.js';

export default {
  id: 'B-05', story: previous.story, title: 'The Back Door', part: 'Case 2 · Part 3', icon: '🕵️',
  chars: harborCast, phoneHolder: 'reyes',
  scenes: { cafe: { loc: 'cafe', mood: 'reconstruction', cast: ['reyes', 'tom'] } },
  teaser: 'Tom couldn’t see that door from the counter. So where was he?',
  teaserRu: 'Том не мог видеть эту дверь от стойки. Где он был?',
  words: {
    apron: word('apron', 'фартук', 'Tom’s ___ got wet in the rain.', 'Фартук Тома промок под дождём.'),
    counter: word('counter', 'стойка', 'Tom works behind the ___.', 'Том работает за стойкой.'),
    blindspot: word('blind spot', 'слепая зона', 'The camera has a ___.', 'У камеры есть слепая зона.'),
    backdoor: word('back door', 'задняя дверь', 'He left by the ___.', 'Он вышел через заднюю дверь.'),
    ferry: previous.words.ferry,
  },
  clues: {
    apron: {
      icon: '🧵', title: 'Tom’s apron', doc: '22:40 · THE GULL\nAPRON WET AFTER THE RAIN',
      text: levels('You found this apron wet.', 'Tom’s [apron] was wet when you first came here.', 'Tom’s [apron] was wet across the front. That fits someone who had stepped outside in the rain.'),
      ru: { a1: "Ты нашёл этот фартук мокрым.", a2: "Фартуку Тома было мокро при твоем первом визите сюда.", b1: "Передняя часть фартука Тома была мокрой. Это подходит тому, кто выходил на улицу в дождь." },
    },
  },
  beats: [
    { type: 'scene', to: 'cafe', shot: 'establish', caption: 'The Gull · 18:22' },
    line('reyes', 'I’ll check the front. Talk to Tom.', 'I’ll make sure nobody is waiting out front. Ask Tom what he saw that night.', 'The terminal is just across the road. I’ll watch the front while you find out what Tom can actually see from his till.', { a1: "Я проверю входную сторону. Поговори с Томом.", a2: "Убедись, что никто не ждет у входа. Спроси Тома, что он видел той ночью.", b1: "Терминал находится прямо через дорогу. Я буду следить за входной стороной, пока ты узнаешь, что именно Том может видеть из своей кассы." }, { shot: 'reyes' }),
    line('tom', 'I told you. I stayed at the counter.', 'I gave you the times already. I was at the [counter] till the man left.', 'I’ve already told you about the fifty pounds. I stayed right at the [counter]. There was nothing else to see.', { a1: "Я уже говорил об этом. Я оставался у стойки.", a2: "Я уже дал тебе временные отметки. Я был у стойки до того, как человек ушел.", b1: "Я уже говорил тебе про пятьдесят фунтов. Я стоял прямо у стойки. Больше я ничего не видел." }, { shot: 'tom' }),
    choice({ text: levels('How do you talk to Tom?', 'Do you want to speak to Tom alone?', 'How do you give Tom a chance to change his story?'), ru: { a1: "Как поговоришь с Томом?", a2: "Хочешь поговорить с Томом наедине?", b1: "Как дашь Тому шанс изменить свою версию?" } },
      option('Ask Tom to talk in private.', 'Поговорить с Томом наедине.', { goto: 'private', flag: 'harborTomHelps' }),
      option('Ask him to tell Reyes what he saw.', 'Попросить его рассказать при Рейес.', { goto: 'record' })),
    line('tom', 'All right. Just you and me.', 'All right. I can show you, if it’s just us for a minute.', 'All right. I’ll show you what happened. Just don’t make me say it across the whole room.', { a1: "Хорошо. Только ты и я.", a2: "Хорошо. Могу показать, если мы ненадолго останемся наедине.", b1: "Понятно. Я покажу, что произошло. Просто не заставляй меня это говорить перед всей комнатой." }, { label: 'private', shot: 'tom', goto: 'reconstruct' }),
    line('reyes', 'Start with what you saw, Tom.', 'We’ll do it here. Tell us only what you saw yourself.', 'We can do it on the record. I’m interested in where you stood, not what you guessed from there.', { a1: "Начни с того, что ты видел, Том.", a2: "Сделаем это здесь. Расскажи только то, что ты сам увидел.", b1: "Мы можем записать всё на диске. Мне важно знать, где ты стоял, а не то, что ты догадался по этому месту." }, { label: 'record', shot: 'reyes' }),
    line('narr', 'Stand where Tom stood. Then check the back door.', 'Put yourself behind the till. Then follow the route to the [back door|backdoor].', 'Rebuild Tom’s version from the room itself. Start at the till and see what changes when you reach the back door.', { a1: "Стань там, где стоял Том. Потом проверь заднюю дверь.", a2: "Поставь себя за кассу. Затем следуй маршруту до задней двери.", b1: "Собери версию Тома из самого помещения. Начни с кассы и посмотри, что изменяется, когда ты достигнешь задней двери." }, { label: 'reconstruct', shot: 'reconstruction' }),
    { type: 'task', who: 'narr', shot: 'replayTill', targets: ['replayTill'],
      steps: [{ do: 'replayTill', text: levels('Tap the till first.', 'Start with the till, where Tom says he stood.', 'Mark the till as Tom’s starting position.'), ru: { a1: "Сначала отметь кассу.", a2: "Начинай с кассы — там, где Том сказал, что стоял.", b1: "Отметь кассу как начальную позицию Тома." } }] },
    line('narr', 'The shelf blocks the view. This is a [blind spot|blindspot].', 'From the till, the shelf creates a [blind spot|blindspot] by the back door.', 'The shelving creates a [blind spot|blindspot]. To see the lane beyond the back door, Tom had to leave the counter.', { a1: "Полка загораживает обзор. Это слепая зона.", a2: "От кассы из-за полки не видно места у задней двери.", b1: "Стеллаж создаёт слепую зону. Чтобы увидеть переулок за задней дверью, Тому пришлось выйти из-за стойки." }, { shot: 'fromTill' }),
    { type: 'task', who: 'narr', shot: 'replayDoor', targets: ['replayDoor'],
      steps: [{ do: 'replayDoor', text: levels('Now tap the back door.', 'Tap the [back door|backdoor] to check Tom’s view.', 'Check the [back door|backdoor]. Could Tom have seen it from the till?'), ru: { a1: "Теперь отметь заднюю дверь.", a2: "Отметь заднюю дверь, чтобы проверить вид Тома.", b1: "Проверь заднюю дверь. Мог ли Том увидеть её из кассы?" } }] },
    line('narr', 'Beside the door, you can see the lane.', 'At the [back door|backdoor], the lane is in full view.', 'From the back door you can see the lane and feel the rain through the gap. This is where the apron got wet.', { a1: "Рядом с дверью виден переулок.", a2: "От задней двери полностью виден переулок.", b1: "С задней двери видно переулок, и через проём чувствуется дождь. Именно здесь промокла повязка." }, { shot: 'fromDoor' }),
    { type: 'clue', id: 'apron' },
    { type: 'interrogate', who: 'tom', examiner: 'you', shot: 'tom',
      hint: { text: 'Which clue shows Tom went out in the rain?', ru: 'Какая улика подсказывает, что Том вышел под дождь?' },
      rounds: [{ statements: [
        { text: 'Oscar paid me to switch off the camera.', ru: 'Оскар заплатил мне, чтобы я выключил камеру.' },
        { text: 'I never stepped outside.', ru: 'Я ни разу не выходил наружу.', lie: 'apron', after: [
          line('you', 'Your apron was wet. What did you see outside?', 'We found your wet apron. What happened at the back door?', 'Your apron was wet across the front, and the service landing is out of sight from the till. Tell us what happened outside.', { a1: "Твоя повязка была мокрой. Что ты увидел снаружи?", a2: "Мы нашли твою мокрую повязку. Что произошло у задней двери?", b1: "Повязка промокла спереди, а служебная посадочная площадка не видна из кассы. Расскажи, что случилось снаружи." }, { shot: 'tom' }),
          line('tom', 'I took Neil through the back door.', 'I walked Neil out through the back. Oscar stayed by the front.', 'I walked Neil through the back door. Oscar stayed by the front with that umbrella, where anyone outside could see him.', { a1: "Я провёл Нила через заднюю дверь.", a2: "Я вывел Нила на улицу через задний выход. Оскар остался у главного входа.", b1: "Я провёл Нила через заднюю дверь. Оскар остался у переднего входа с зонтиком, где его мог увидеть любой снаружи." }),
        ] },
      ] }] },
    line('tom', 'He paid me so they wouldn’t see Neil.', 'Oscar wanted Neil off the camera. The money was for that, not for the till.', 'The fifty pounds were for a way out that didn’t leave Neil’s face on the recording. The missing cash came later.', { a1: "Он заплатил мне, чтобы они не заметили Нила.", a2: "Оскар хотел, чтобы Нил не попал на запись. За это он и заплатил. К кассе деньги отношения не имели.", b1: "Оскар заплатил пятьдесят фунтов, чтобы Нил мог уйти и его лицо не осталось на записи. Наличные пропали позже." }, { shot: 'tom' }),
    line('tom', 'That lane goes to the terminal.', 'The lane runs behind the terminal. The side gate still works.', 'The lane and the terminal’s service gate meet round the corner. If you have to move Neil, don’t send him out to the road.', { a1: "Этот переулок ведёт в терминал.", a2: "Переулок проходит сзади терминала. Боковая дверь всё ещё работает.", b1: "Переулок и служебные ворота терминала встречаются за углом. Если нужно переместить Нила, не выводи его на дорогу." }, { shot: 'fromDoor' }),
    line('neil', 'There’s a car here. The driver says it’s from Reyes. Do I get in?', 'A car’s here. The driver says Reyes sent him. Should I get in?', 'The driver has just said he’s here for the Reyes pickup. He’s opening the door. Do you want me to get in?', { a1: "Тут есть машина. Водитель говорит, что она от Рейес. Мне садиться?", a2: "Машина здесь. Водитель говорит, что её прислал Рейес. Мне садиться?", b1: "Водитель только что сказал, что за мной его прислала Рейес. Он открывает дверь. Мне садиться?" }, { shot: 'wide', sfx: 'ring' }),
    { type: 'end' },
  ],
};
