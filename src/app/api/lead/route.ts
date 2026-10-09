/**
 * Серверный обработчик заявок с сайта.
 * POST /api/lead -> проверка данных -> отправка в Telegram через Bot API.
 *
 * Токен бота и ID получателя читаются только из переменных окружения сервера
 * (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID) и никогда не возвращаются клиенту.
 */

import { allowedProcedures, site } from '../../../config/site';
import { checkRateLimit } from '../../../lib/rate-limit';
import { formatLeadMessage, sendTelegramMessage, telegramErrorHint } from '../../../lib/telegram';
import { validateLead } from '../../../lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 4096;
const MIN_FILL_MS = 3000;
const RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };

const SUCCESS_MESSAGE = site.booking.successMessage;
const GENERIC_ERROR = 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.';
const SERVICE_ERROR = `Не удалось отправить заявку. Пожалуйста, позвоните нам: ${site.contacts.phoneDisplay} или напишите в Telegram ${site.contacts.telegramBookingLabel}.`;

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'unknown';
}

/** Запрос должен приходить с того же сайта (защита от отправки с чужих страниц). */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // запросы без Origin (например, с сервера) допускаем
  try {
    const originHost = new URL(origin).host;
    const requestHost = request.headers.get('host') ?? new URL(request.url).host;
    return originHost === requestHost;
  } catch {
    return false;
  }
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return json(415, { ok: false, message: GENERIC_ERROR });
  }

  if (!isSameOrigin(request)) {
    return json(403, { ok: false, message: GENERIC_ERROR });
  }

  const rate = checkRateLimit(`lead:${clientIp(request)}`, RATE_LIMIT);
  if (!rate.allowed) {
    return json(429, {
      ok: false,
      message: 'Слишком много заявок с вашего адреса. Попробуйте через 15 минут или позвоните нам.',
    });
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return json(413, { ok: false, message: GENERIC_ERROR });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawBody) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
    body = parsed as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, message: GENERIC_ERROR });
  }

  // Honeypot: скрытое поле должно остаться пустым. Заполненное поле — почти наверняка бот.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return json(400, { ok: false, message: GENERIC_ERROR });
  }

  // Слишком быстрая отправка формы (меньше 3 секунд после открытия) — признак бота.
  const startedAt = typeof body.startedAt === 'number' ? body.startedAt : NaN;
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return json(400, { ok: false, message: GENERIC_ERROR });
  }

  const validation = validateLead(body, allowedProcedures);
  if (!validation.ok) {
    return json(422, {
      ok: false,
      message: 'Проверьте, пожалуйста, поля формы.',
      errors: validation.errors,
    });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    console.error('[lead] Не заданы переменные окружения TELEGRAM_BOT_TOKEN и/или TELEGRAM_CHAT_ID.');
    return json(503, { ok: false, message: SERVICE_ERROR });
  }

  const text = formatLeadMessage(validation.lead, site.name);
  const result = await sendTelegramMessage(text, { token, chatId });

  if (!result.ok) {
    // В лог пишем только код и подсказку — без токена и без персональных данных клиента.
    console.error(
      `[lead] Telegram не принял сообщение: reason=${result.reason} status=${result.status ?? '-'} ` +
        `description=${result.description ?? '-'}. ${telegramErrorHint(result)}`,
    );
    return json(502, { ok: false, message: SERVICE_ERROR });
  }

  return json(200, { ok: true, message: SUCCESS_MESSAGE });
}
