import previous from './b03.js';
import { levels, line, choice, option, word } from './episode.js';

export const harborCast = {
  ...previous.chars,
  reyes: { ...previous.chars.reyes, name: 'Reyes' },
  neil: { name: 'Neil', role: 'dispatcher', color: '#83c9d1', model: 'men_Casual2', voice: 'bm_fable' },
};

export default {
  id: 'B-04', story: previous.story, title: 'The Pickup', part: 'Case 2 · Part 2', icon: '🕵️',
  chars: harborCast, phoneHolder: 'reyes',
  scenes: {
    office: { ...previous.scenes.office, mood: 'archive' },
    terminal: { loc: 'terminal', cast: ['neil', 'reyes'] },
  },
  teaser: 'The real slip leads to a man who saw what happened on the ferry.',
  teaserRu: 'Настоящая квитанция ведёт к человеку, который знает, что произошло на пароме.',
  words: {
    locker: word('locker', 'камера хранения', 'The case is in the ___.', 'Чемоданчик в камере хранения.'),
    witness: previous.words.witness,
    ferry: word('ferry', 'паром', 'The ___ leaves at nine.', 'Паром отправляется в девять.'),
    pickup: word('pickup', 'место или время, когда за кем-то заедут', 'The ___ is at the main doors.', 'Машина заберёт нас у главного входа.'),
    dispatcher: word('dispatcher', 'диспетчер', 'A ___ answers calls from boats.', 'Диспетчер отвечает на звонки с судов.'),
  },
  clues: {
    original: {
      icon: '🧾', title: 'The signed copy', doc: 'TRANSFER 061\nDOCK 9 / LOCKER 4\nO. BLACKWOOD',
      text: levels('Oscar signed this. It says Dock Nine, Locker Four.', 'The signed copy sends the case to [locker] four at Dock Nine.', 'The original is addressed to Dock Nine, [locker] four. The signature is in ink on this copy.'),
      ru: { a1: "Оскар подписал это. Написано: Девятый причал, Камера хранения № 4.", a2: "На подписанном экземпляре указан адрес доставки чемоданчика: девятый причал, камера хранения номер четыре.", b1: "Оригинал адресован Девятому причалу, камере хранения номер четыре. Подпись на этой копии выполнена чернилами." },
    },
    archive: {
      icon: '💼', title: 'The sealed archive case', doc: 'TRANSFER 061\nFERRY ALARM RECORDINGS\nSEAL INTACT',
      text: levels('The case number is 061. The seal is still on.', 'Transfer 061 is on the case. Nobody has broken the seal.', 'The transfer number matches Oscar’s slip. The ferry recordings are still sealed inside.'),
      ru: { a1: "Номер чемоданчика — 061. Пломба всё ещё на месте.", a2: "На чемоданчике указан номер передачи 061. Никто не вскрывал пломбу.", b1: "Номер передачи совпадает с накладной Оскара. Записи переговоров с парома всё ещё внутри под пломбой." },
    },
  },
  beats: [
    { type: 'scene', to: 'office', shot: 'desk', caption: 'Blackwood & Reyes · 18:06' },
    line('reyes', 'Oscar said to look under the drawer.', 'Oscar left the real slip under his bottom drawer. He told us himself.', 'Oscar called from somewhere he couldn’t talk. He gave us one place to look: under the bottom drawer.', { a1: "Оскар сказал посмотреть под нижний ящик.", a2: "Оскар оставил настоящий листок под нижним ящиком. Он сам нам об этом сообщил.", b1: "Оскар позвонил с места, откуда не мог говорить долго. Он указал одно место: под нижний ящик стола." }, { shot: 'reyes-close' }),
    line('jenna', 'Leave me the driver’s copy.', 'Leave the driver’s copy with me. Take the original when you find it.', 'I’ll keep the driver’s copy here. If you have to show anybody a slip, show them the one Oscar actually touched.', { a1: "Дай мне копию для водителя.", a2: "Оставь копию для водителя у меня. Возьми оригинал, когда найдёшь его.", b1: "Я оставлю копию для водителя здесь. Если придётся показывать кому-нибудь чек — покажи тот, который Оскар действительно держал в руках." }, { shot: 'jenna' }),
    { type: 'explore', views: ['search-slips'], clues: ['original'], need: ['original'],
      hint: levels('Look below the desk drawer.', 'Find Oscar’s slip below the bottom drawer.', 'Check below the bottom drawer where Oscar hid the original.'), hintRu: { a1: "Посмотри под нижний ящик стола.", a2: "Найди листок Оскара под нижним ящиком.", b1: "Проверь под нижним ящиком, где Оскар спрятал оригинал." } },
    line('reyes', 'Dock Nine. Locker Four. Let’s go.', 'Dock Nine. Locker Four. Keep the destination between us for now.', 'That’s the number on Oscar’s original. We’ll start at the locker and leave everyone else to the paperwork.', { a1: "Девятый причал. Камера хранения номер четыре. Пойдём.", a2: "Девятый причал. Камера хранения номер четыре. Пока держи это место в секрете между нами.", b1: "Это номер с оригинала Оскара. Начнём проверку со склада, остальных оставим заниматься бумажной работой." }, { shot: 'original' }),
    { type: 'scene', to: 'terminal', shot: 'ferry', caption: 'Dock Nine · Ferry terminal', reset: true },
    line('narr', 'Rain hits the glass. Someone is at locker four.', 'Rain ticks against the glass. A man waits by [locker] four.', 'The departure board clicks over to DELAYED. The only man without luggage is waiting by [locker] four.', { a1: "Дождь барабанит по стеклу. Кто-то у камеры хранения номер четыре.", a2: "Капли дождя стучат о стекло. Мужчина ждёт у камеры хранения номер четыре.", b1: "Панель вылета переключается на ЗАПОЗДАНИЕ. Единственный человек без багажа стоит у камеры хранения № 4." }, { shot: 'ferry-bow' }),
    { ...choice({ text: levels('What do you show him?', 'How do you check that he knows Oscar?', 'How do you check he’s the man Oscar sent you to?'), ru: { a1: "Что покажешь ему?", a2: "Как проверишь, что он знает Оскара?", b1: "Как проверишь, что Оскар отправил тебя именно к нему?" } },
      option('Show him the signed slip.', 'Показать оригинал квитанции.', { goto: 'show-slip' }),
      option('Ask who took the photo at Dock Nine.', 'Спросить, кто сделал фото на девятом причале.', { goto: 'ask-photo' })), shot: 'neil' },
    line('neil', 'I know who signed this. I’m Neil.', 'That’s Oscar’s signature. He told me you’d find his copy. I’m Neil Ward.', 'Oscar said the person with his own copy would come to this locker. Neil Ward. I worked ferry dispatch.', levels('Я знаю, кто это подписал. Я Нил.', 'Это подпись Оскара. Он сказал, что ты найдёшь его экземпляр. Я Нил Уорд.', 'Оскар сказал, что к этой камере придёт человек с его экземпляром. Нил Уорд. Я работал диспетчером на пароме.'), { label: 'show-slip', shot: 'neil', goto: 'seal' }),
    line('neil', 'Oscar took it. I’m the man in the hood.', 'Oscar took the photo. The man in the hood is me. Neil Ward.', 'Oscar balanced his phone on a bollard and took it on a timer. The man in the hood is me. Neil Ward.', { a1: "Фото сделал Оскар. Человек в капюшоне — это я. Нил Уорд.", a2: "Фото сделал Оскар. Человек в капюшоне на снимке — я. Нил Уорд.", b1: "Оскар поставил телефон на булыжник и сделал снимок по таймеру. Человек в капюшоне — это я, Нил Уорд." }, { label: 'ask-photo', shot: 'neil' }),
    { type: 'clue', id: 'archive', label: 'seal' },
    line('neil', 'There was a fire on the ferry. I was on the radio.', 'I was the [dispatcher] the night the [ferry] caught fire. The radio recording is in here.', 'The night of the ferry fire, every call went through my desk. Oscar got the original recording out of the archive for me.', { a1: "На пароме был пожар. Я тогда был на связи по рации.", a2: "Я был диспетчером в ночь пожара на пароме. Запись переговоров здесь.", b1: "В ночь пожара на пароме все вызовы шли через меня. Оскар достал для меня оригинал записи из архива." }, { shot: 'neil' }),
    line('neil', 'I lost my job. They said I called too late.', 'They said I called for help too late. I lost my job. The recording has the real call.', 'Their report says I waited to call for help. I lost my job over that sentence. I want you to hear the recording before you hear their story.', { a1: "Мне сказали, что я позвал на помощь слишком поздно. Из-за этого лишили работы.", a2: "Сказали, что я позвонил за помощью слишком поздно. Я потерял работу из-за этой записи. В ней — настоящий звонок.", b1: "В их отчёте написано, что я ждал, прежде чем звонить на помощь. Из-за этого предложения меня лишили работы. Хочу, чтобы ты сначала услышал запись, а потом уже их историю." }, { shot: 'neil' }),
    line('reyes', 'I can get you a car. Stay inside until I call.', 'I can arrange a [pickup]. Wait inside with the case until we confirm the car.', 'We can get you to a safe place without parading that case across the quay. Stay inside until we confirm the car.', { a1: "Я могу организовать машину для тебя. Останься внутри с чемоданчиком до тех пор, пока мы не подтвердим водителя.", a2: "Я могу вызвать машину. Жди внутри с чемоданчиком, пока мы не подтвердим водителя.", b1: "Мы можем отвезти тебя в безопасное место и не показывать чемоданчик всему причалу. Жди внутри, пока мы не подтвердим машину." }, { shot: 'reyes' }),
    choice({ text: levels('Where should the car stop?', 'Where do you want the car to pick Neil up?', 'Where do you want Jenna to send Neil’s car?'), ru: { a1: "Где должна остановиться машина?", a2: "Откуда машина заберёт Нила?", b1: "Куда Дженне отправить машину за Нилом?" } },
      option('Main doors. There are people there.', 'У главного входа. Там людно.', { goto: 'public-pickup' }),
      option('Service doors. Fewer people will see him.', 'У служебного входа. Там Нила увидит меньше людей.', { goto: 'service-pickup', flag: 'harborServicePickup' })),
    line('jenna', 'Main doors. I’ll book it.', 'I’ll book it for the main doors. The driver will say it’s from Reyes.', 'Main doors. I’m putting the car through as a Reyes pickup so Neil knows who sent it.', { a1: "Главные двери. Я оформлю заказ.", a2: "Я забронирую главные двери. Водитель скажет, что машина от Рейес.", b1: "Главный вход. Оформлю машину от имени Рейес, чтобы Нил знал, кто её прислал." }, { label: 'public-pickup', shot: 'main', goto: 'warning' }),
    line('jenna', 'Service doors. I’ll book it.', 'I’ll book it for the service doors. The driver will say it’s from Reyes.', 'Service doors, then. I’m putting the car through as a Reyes pickup so Neil knows who sent it.', { a1: "Служебные двери. Я оформлю это.", a2: "Оформлю служебные двери. Водитель скажет, что машина от Рейес.", b1: "Тогда служебный вход. Оформлю машину от имени Рейес, чтобы Нил знал, кто её прислал." }, { label: 'service-pickup', shot: 'service' }),
    line('neil', 'Ask Tom why he went out in the rain.', 'Tom knew someone was watching the café. Ask him why he went out in the rain.', 'You met Tom, right? Ask him why his apron was wet. And ask him what he could see from the back door.', { a1: "Попроси Тома объяснить, почему он вышел в дождь.", a2: "Том знал, что его наблюдали у кафе. Попроси его объяснить, почему он вышел в дождь.", b1: "Ты встречал Тома? Спроси его, почему его фартук был мокрым. И спроси, что он видел из задней двери." }, { label: 'warning', shot: 'neil' }),
    line('reyes', 'Oscar never arrived. He’s gone.', 'I just called the safe address. Oscar never got there.', 'The place I sent Oscar to just called back. They’ve been waiting since his call to the office. He never arrived.', { a1: "Оскар не прибыл. Он исчез.", a2: "Я только что позвонил по безопасному адресу. Оскар так и не появился там.", b1: "Место, куда я отправил Оскара, уже перезвонило обратно. Они ждут с момента его звонка в офис. Он никогда не прибыл." }, { shot: 'wide', sfx: 'ring' }),
    { type: 'end' },
  ],
};
