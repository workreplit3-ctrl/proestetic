/**
 * Помогает узнать Chat ID получателя заявок.
 *
 * Как использовать (на своём компьютере, в папке проекта):
 *   1. Получатель (@alexastin) открывает бота и нажимает «Start» (или отправляет /start).
 *   2. Запустите:  TELEGRAM_BOT_TOKEN=ваш_токен node scripts/get-chat-id.mjs
 *   3. Скрипт покажет ID чатов, из которых недавно писали боту.
 *
 * Токен передаётся только через переменную окружения и нигде не сохраняется.
 */

const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
if (!token) {
  console.error('Не задана переменная TELEGRAM_BOT_TOKEN. См. ИНСТРУКЦИЯ.md, раздел «Chat ID».');
  process.exit(1);
}

const response = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=50`);
const payload = await response.json().catch(() => ({}));

if (!response.ok || !payload.ok) {
  console.error(`Telegram вернул ошибку (${response.status}): ${payload.description ?? 'нет описания'}`);
  console.error('Проверьте, что токен скопирован полностью и без пробелов.');
  process.exit(1);
}

const chats = new Map();
for (const update of payload.result ?? []) {
  const chat = update.message?.chat ?? update.channel_post?.chat ?? update.my_chat_member?.chat;
  if (!chat) continue;
  const name =
    chat.title ?? [chat.first_name, chat.last_name].filter(Boolean).join(' ') ?? chat.username ?? '—';
  chats.set(String(chat.id), { name, username: chat.username ?? null, type: chat.type });
}

if (chats.size === 0) {
  console.log('Пока нет сообщений боту. Попросите получателя открыть бота и нажать «Start», затем запустите скрипт снова.');
  process.exit(0);
}

console.log('Найденные чаты (возьмите нужный ID для TELEGRAM_CHAT_ID):\n');
for (const [id, info] of chats) {
  const user = info.username ? ` @${info.username}` : '';
  console.log(`  ID: ${id}   — ${info.name}${user} (${info.type})`);
}
