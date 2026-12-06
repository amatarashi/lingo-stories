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
      ru: 'На оригинале стоит подпись Оскара. Чемоданчик отправили на девятый причал, в камеру хранения № 4.',
    },
    archive: {
      icon: '💼', title: 'The sealed archive case', doc: 'TRANSFER 061\nFERRY ALARM RECORDINGS\nSEAL INTACT',
      text: levels('The case number is 061. The seal is still on.', 'Transfer 061 is on the case. Nobody has broken the seal.', 'The transfer number matches Oscar’s slip. The ferry recordings are still sealed inside.'),
      ru: 'Номер чемоданчика совпадает с квитанцией Оскара. Пломба на месте.',
    },
  },
  beats: [
    { type: 'scene', to: 'office', shot: 'desk', caption: 'Blackwood & Reyes · 18:06' },
    line('reyes', 'Oscar said to look under the drawer.', 'Oscar left the real slip under his bottom drawer. He told us himself.', 'Oscar called from somewhere he couldn’t talk. He gave us one place to look: under the bottom drawer.', 'Оскар не мог долго говорить. Он успел сказать, что оригинал под нижним ящиком.', { shot: 'reyes-close' }),
    line('jenna', 'Leave me the driver’s copy.', 'Leave the driver’s copy with me. Take the original when you find it.', 'I’ll keep the driver’s copy here. If you have to show anybody a slip, show them the one Oscar actually touched.', 'Копию водителя оставьте мне. Если придётся показывать кому-нибудь квитанцию, возьмите оригинал.', { shot: 'jenna' }),
    { type: 'explore', views: ['search-slips'], clues: ['original'], need: ['original'],
      hint: levels('Look below the desk drawer.', 'Find Oscar’s slip below the bottom drawer.', 'Check below the bottom drawer where Oscar hid the original.'), hintRu: 'Загляни под нижний ящик и найди оригинал.' },
    line('reyes', 'Dock Nine. Locker Four. Let’s go.', 'Dock Nine. Locker Four. Keep the destination between us for now.', 'That’s the number on Oscar’s original. We’ll start at the locker and leave everyone else to the paperwork.', 'Девятый причал, камера номер четыре. Для начала проверим её.', { shot: 'original' }),
    { type: 'scene', to: 'terminal', shot: 'ferry', caption: 'Dock Nine · Ferry terminal', reset: true },
    line('narr', 'Rain hits the glass. Someone is at locker four.', 'Rain ticks against the glass. A man waits by [locker] four.', 'The departure board clicks over to DELAYED. The only man without luggage is waiting by [locker] four.', 'Табло меняется на «Задержан». У камеры номер четыре стоит мужчина без багажа.', { shot: 'ferry-bow' }),
    { ...choice(levels('What do you show him?', 'How do you check that he knows Oscar?', 'How do you check he’s the man Oscar sent you to?'),
      option('Show him the signed slip.', 'Показать оригинал квитанции.', { goto: 'show-slip' }),
      option('Ask who took the photo at Dock Nine.', 'Спросить, кто сделал фото на девятом причале.', { goto: 'ask-photo' })), shot: 'neil' },
    line('neil', 'I know that signature. I’m Neil.', 'That’s Oscar’s signature. He told me you’d find his copy. I’m Neil Ward.', 'Oscar said the person with his own copy would come to this locker. Neil Ward. I worked ferry dispatch.', 'Оскар сказал, что к камере придёт человек с его экземпляром. Нил Уорд, бывший диспетчер парома.', { label: 'show-slip', shot: 'neil', goto: 'seal' }),
    line('neil', 'Oscar took it. I’m the man in the hood.', 'Oscar took the photo. The man in the hood is me. Neil Ward.', 'Oscar balanced his phone on a bollard and took it on a timer. The man in the hood is me. Neil Ward.', 'Оскар поставил телефон на тумбу и включил таймер. Человек в капюшоне на снимке — я. Нил Уорд.', { label: 'ask-photo', shot: 'neil' }),
    { type: 'clue', id: 'archive', label: 'seal' },
    line('neil', 'There was a fire on the ferry. I was on the radio.', 'I was the [dispatcher] the night the [ferry] caught fire. The radio recording is in here.', 'The night of the ferry fire, every call went through my desk. Oscar got the original recording out of the archive for me.', 'В ночь пожара на пароме все вызовы шли через меня. Оскар достал оригинал записи из архива.', { shot: 'neil' }),
    line('neil', 'I lost my job. They said I called too late.', 'They said I called for help too late. I lost my job. The recording has the real call.', 'Their report says I waited to call for help. I lost my job over that sentence. I want you to hear the recording before you hear their story.', 'В отчёте написали, что я слишком поздно позвал на помощь. Из-за этой строчки я потерял работу. Сначала послушайте оригинал.', { shot: 'neil' }),
    line('reyes', 'I can get you a car. Stay inside until I call.', 'I can arrange a [pickup]. Wait inside with the case until we confirm the car.', 'We can get you to a safe place without parading that case across the quay. Stay inside until we confirm the car.', 'Организуем машину. Жди внутри с чемоданчиком, пока мы не подтвердим водителя.', { shot: 'reyes' }),
    choice(levels('Where should the car stop?', 'Where do you want the car to pick Neil up?', 'Where do you want Jenna to send Neil’s car?'),
      option('Main doors. There are people there.', 'У главного входа. Там людно.', { goto: 'public-pickup' }),
      option('Service doors. Fewer people will see him.', 'У служебного входа. Там Нила увидит меньше людей.', { goto: 'service-pickup', flag: 'harborServicePickup' })),
    line('jenna', 'Main doors. I’ll book it.', 'I’ll book it for the main doors. The driver will say it’s from Reyes.', 'Main doors. I’m putting the car through as a Reyes pickup so Neil knows who sent it.', 'Главный вход. Оформлю машину от имени Рейес, чтобы Нил знал, кто её прислал.', { label: 'public-pickup', shot: 'main', goto: 'warning' }),
    line('jenna', 'Service doors. I’ll book it.', 'I’ll book it for the service doors. The driver will say it’s from Reyes.', 'Service doors, then. I’m putting the car through as a Reyes pickup so Neil knows who sent it.', 'Служебный вход. Оформлю машину от имени Рейес, чтобы Нил знал, кто её прислал.', { label: 'service-pickup', shot: 'service' }),
    line('neil', 'Ask Tom why he went out in the rain.', 'Tom knew someone was watching the café. Ask him why he went out in the rain.', 'You met Tom, right? Ask him why his apron was wet. And ask him what he could see from the back door.', 'Вы же говорили с Томом? Спросите, почему его фартук был мокрым. И что он видел у задней двери.', { label: 'warning', shot: 'neil' }),
    line('reyes', 'Oscar never arrived. He’s gone.', 'I just called the safe address. Oscar never got there.', 'The place I sent Oscar to just called back. They’ve been waiting since his call to the office. He never arrived.', 'Мне только что перезвонили оттуда, где должен был ждать Оскар. После звонка в офис он так и не приехал.', { shot: 'wide', sfx: 'ring' }),
    { type: 'end' },
  ],
};
