/**
 * Отправка сообщений через Telegram Bot API.
 * Работает только на сервере: токен бота никогда не попадает в браузер.
 */

import type { Lead } from './validation';
import { formatDateRu } from './validation';

const TELEGRAM_API = 'https://api.telegram.org';
const DEFAULT_TIMEOUT_MS = 8000;

export type TelegramSendResult =
  | { ok: true }
  | {
      ok: false;
      reason: 'network' | 'telegram' | 'timeout';
      /** HTTP-статус ответа Telegram, если он был получен. */
      status?: number;
      /** Описание ошибки от Telegram (без токена). */
      description?: string;
    };

/** Текст заявки в том формате, который согласован с заказчиком. */
export function formatLeadMessage(lead: Lead, siteName: string): string {
  return [
    `🔔 Новая заявка с сайта ${siteName}`,
    '',
    `👤 Имя: ${lead.name}`,
    `📱 Телефон: ${lead.phone}`,
    `💆 Процедура: ${lead.procedure}`,
    `📅 Дата: ${lead.date ? formatDateRu(lead.date) : 'не указана'}`,
    `🕒 Время: ${lead.time || 'не указано'}`,
    `💬 Комментарий: ${lead.comment || 'нет'}`,
    '',
    `🌐 Источник: сайт ${siteName}`,
  ].join('\n');
}

type SendOptions = {
  token: string;
  chatId: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
};

/**
 * Отправляет текст в чат. Не использует parse_mode, поэтому пользовательский текст
 * не интерпретируется как разметка.
 */
export async function sendTelegramMessage(text: string, options: SendOptions): Promise<TelegramSendResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetchImpl(`${TELEGRAM_API}/bot${options.token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: options.chatId,
        text,
        disable_web_page_preview: true,
      }),
      signal: controller.signal,
      cache: 'no-store',
    });

    let payload: { ok?: boolean; description?: string } = {};
    try {
      payload = (await response.json()) as typeof payload;
    } catch {
      payload = {};
    }

    if (response.ok && payload.ok === true) {
      return { ok: true };
    }
    return {
      ok: false,
      reason: 'telegram',
      status: response.status,
      description: typeof payload.description === 'string' ? payload.description : undefined,
    };
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    return { ok: false, reason: aborted ? 'timeout' : 'network' };
  } finally {
    clearTimeout(timer);
  }
}

/** Подсказка для владельца по типичным ошибкам Telegram (выводится только в серверный лог). */
export function telegramErrorHint(result: TelegramSendResult): string {
  if (result.ok) return '';
  if (result.reason === 'timeout') return 'Telegram не ответил за отведённое время.';
  if (result.reason === 'network') return 'Сетевая ошибка при обращении к Telegram.';
  switch (result.status) {
    case 401:
      return 'Токен бота неверный или отозван. Проверьте TELEGRAM_BOT_TOKEN в настройках Vercel.';
    case 400:
      return 'Telegram отклонил запрос. Чаще всего неверный TELEGRAM_CHAT_ID.';
    case 403:
      return 'Бот не может написать получателю. Получатель должен открыть бота и нажать «Start».';
    case 429:
      return 'Telegram временно ограничил отправку (слишком много запросов).';
    default:
      return 'Telegram вернул ошибку. См. описание в логе.';
  }
}
