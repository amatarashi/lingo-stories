export const demoUrl = 'https://lingo-stories-play-demo.smilingquail1.chatgpt.site/';
export const welcome = 'Привет! Это демо Lingo Stories 🎮\n\nНачни с загадочного сигнала на полярной станции или проведи первый день в музыкальной студии Камдена. Обе серии бесплатны, а продолжения ждут в клубе.\n\nНажми «Играть», чтобы открыть демо 🤍';
export const about = '🎮 Английский через сюжеты. Две бесплатные серии про полярную станцию и музыкальную студию в Камдене.';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/telegram') return new Response(null, { status: 404 });
    if (request.method !== 'POST') return new Response(null, { status: 405 });
    if (!env.DEMO_WEBHOOK_SECRET || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.DEMO_WEBHOOK_SECRET) {
      return new Response(null, { status: 403 });
    }
    const update = await request.json().catch(() => null);
    const msg = update?.message;
    if (msg?.chat?.type !== 'private' || !Number.isSafeInteger(msg.chat.id) || !/^\/start(?:@LingoStoriesPreviewBot)?(?:\s|$)/i.test(msg?.text ?? '')) {
      return new Response(null, { status: 204 });
    }
    return Response.json({
      method: 'sendMessage',
      chat_id: msg.chat.id,
      text: welcome,
      reply_markup: { inline_keyboard: [[{ text: 'Играть', web_app: { url: demoUrl } }]] },
    });
  },
};
