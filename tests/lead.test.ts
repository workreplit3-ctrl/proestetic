import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { validateLead, normalizePhone, isAcceptableDate, formatDateRu } from '../src/lib/validation';
import { formatLeadMessage } from '../src/lib/telegram';
import { resetRateLimitForTests } from '../src/lib/rate-limit';
import { allowedProcedures } from '../src/config/site';
import { POST } from '../src/app/api/lead/route';

const NOW = new Date('2026-10-09T10:00:00Z');
const validInput = () => ({
  name: 'Анна',
  phone: '+7 999 123-45-67',
  procedure: 'Массаж лица',
  date: '2026-11-15',
  time: '15:00',
  comment: 'Первый визит',
  consent: true,
  website: '',
  startedAt: Date.now() - 10_000,
});

test('валидная заявка проходит и нормализует телефон', () => {
  const result = validateLead(validInput(), allowedProcedures, NOW);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.lead.phone, '+79991234567');
    assert.equal(result.lead.name, 'Анна');
    assert.equal(result.lead.procedure, 'Массаж лица');
  }
});

test('обязательные поля: имя, телефон и согласие', () => {
  const result = validateLead({ ...validInput(), name: '', phone: '', consent: false }, allowedProcedures, NOW);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.name);
    assert.ok(result.errors.phone);
    assert.ok(result.errors.consent);
  }
});

test('имя с цифрами и служебными символами отклоняется', () => {
  const result = validateLead({ ...validInput(), name: 'Анна<script>' }, allowedProcedures, NOW);
  assert.equal(result.ok, false);
  if (!result.ok) assert.ok(result.errors.name);
});

test('телефон: допускаются 8XXXXXXXXXX и +7; мусор отклоняется', () => {
  assert.equal(normalizePhone('8 (922) 487-68-76'), '+79224876876');
  assert.equal(normalizePhone('+7 922 487 68 76'), '+79224876876');
  assert.equal(normalizePhone('abc'), null);
  assert.equal(normalizePhone('123'), null);
  assert.equal(normalizePhone('+7 999 123 45 67 89 00 11'), null);
});

test('дата: прошедшая дата и несуществующий день отклоняются, пустая допустима', () => {
  assert.equal(isAcceptableDate('2026-10-09', NOW), true);
  assert.equal(isAcceptableDate('2025-01-01', NOW), false);
  assert.equal(isAcceptableDate('2026-02-30', NOW), false);
  assert.equal(isAcceptableDate('15.11.2026', NOW), false);
  assert.equal(formatDateRu('2026-11-15'), '15.11.2026');
  const result = validateLead({ ...validInput(), date: '', time: '' }, allowedProcedures, NOW);
  assert.equal(result.ok, true);
});

test('процедура вне списка и слишком длинный комментарий отклоняются', () => {
  const badProcedure = validateLead({ ...validInput(), procedure: 'Что-то другое' }, allowedProcedures, NOW);
  assert.equal(badProcedure.ok, false);
  const longComment = validateLead({ ...validInput(), comment: 'а'.repeat(501) }, allowedProcedures, NOW);
  assert.equal(longComment.ok, false);
});

test('формат сообщения в Telegram соответствует ТЗ', () => {
  const result = validateLead(validInput(), allowedProcedures, NOW);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const text = formatLeadMessage(result.lead, 'Proestetic');
  assert.match(text, /^🔔 Новая заявка с сайта Proestetic/);
  assert.match(text, /👤 Имя: Анна/);
  assert.match(text, /📱 Телефон: \+79991234567/);
  assert.match(text, /💆 Процедура: Массаж лица/);
  assert.match(text, /📅 Дата: 15\.11\.2026/);
  assert.match(text, /🕒 Время: 15:00/);
  assert.match(text, /💬 Комментарий: Первый визит/);
  assert.match(text, /🌐 Источник: сайт Proestetic$/);
});

// ---------- Тесты API-обработчика с мокнутым Telegram ----------

type FetchCall = { url: string; body: unknown };
let fetchCalls: FetchCall[] = [];
let telegramResponder: () => Response | Promise<Response> = () =>
  new Response(JSON.stringify({ ok: true, result: {} }), { status: 200 });
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
let ipCounter = 0;

beforeEach(() => {
  resetRateLimitForTests();
  fetchCalls = [];
  telegramResponder = () => new Response(JSON.stringify({ ok: true, result: {} }), { status: 200 });
  ipCounter += 1;
  process.env.TELEGRAM_BOT_TOKEN = 'TEST_TOKEN_123:ABC';
  process.env.TELEGRAM_CHAT_ID = '42';
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    fetchCalls.push({ url: String(url), body: JSON.parse(String(init?.body ?? '{}')) });
    return telegramResponder();
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  process.env = { ...originalEnv };
});

function makeRequest(body: unknown, opts: { headers?: Record<string, string>; raw?: string } = {}): Request {
  return new Request('https://proestetic.example/api/lead', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      host: 'proestetic.example',
      'x-forwarded-for': `10.0.0.${ipCounter}`,
      ...opts.headers,
    },
    body: opts.raw ?? JSON.stringify(body),
  });
}

test('успешная заявка: отправляется в Telegram и возвращается подтверждение', async () => {
  const res = await POST(makeRequest(validInput()));
  assert.equal(res.status, 200);
  const data = (await res.json()) as { ok: boolean; message: string };
  assert.equal(data.ok, true);
  assert.equal(data.message, 'Спасибо! Ваша заявка отправлена. Мы скоро с вами свяжемся.');
  assert.equal(fetchCalls.length, 1);
  assert.match(fetchCalls[0].url, /^https:\/\/api\.telegram\.org\/botTEST_TOKEN_123:ABC\/sendMessage$/);
  const sent = fetchCalls[0].body as { chat_id: string; text: string };
  assert.equal(sent.chat_id, '42');
  assert.match(sent.text, /Новая заявка с сайта Proestetic/);
});

test('ответ клиенту никогда не содержит токен бота', async () => {
  telegramResponder = () => new Response(JSON.stringify({ ok: false, description: 'Unauthorized' }), { status: 401 });
  const res = await POST(makeRequest(validInput()));
  const text = await res.text();
  assert.equal(res.status, 502);
  assert.equal(text.includes('TEST_TOKEN'), false);
});

test('ошибка Telegram (401): клиент получает честную ошибку, а не подтверждение', async () => {
  telegramResponder = () => new Response(JSON.stringify({ ok: false, description: 'Unauthorized' }), { status: 401 });
  const res = await POST(makeRequest(validInput()));
  const data = (await res.json()) as { ok: boolean; message: string };
  assert.equal(res.status, 502);
  assert.equal(data.ok, false);
  assert.doesNotMatch(data.message, /отправлена/);
});

test('сетевая ошибка при обращении к Telegram: честная ошибка 502', async () => {
  telegramResponder = () => {
    throw new TypeError('fetch failed');
  };
  const res = await POST(makeRequest(validInput()));
  assert.equal(res.status, 502);
});

test('нет переменных окружения: 503 и понятный текст, без ложного успеха', async () => {
  delete process.env.TELEGRAM_BOT_TOKEN;
  const res = await POST(makeRequest(validInput()));
  const data = (await res.json()) as { ok: boolean };
  assert.equal(res.status, 503);
  assert.equal(data.ok, false);
  assert.equal(fetchCalls.length, 0);
});

test('honeypot: заполненное скрытое поле блокирует заявку', async () => {
  const res = await POST(makeRequest({ ...validInput(), website: 'http://spam.example' }));
  assert.equal(res.status, 400);
  assert.equal(fetchCalls.length, 0);
});

test('слишком быстрая отправка формы (< 3 сек) блокируется', async () => {
  const res = await POST(makeRequest({ ...validInput(), startedAt: Date.now() }));
  assert.equal(res.status, 400);
  assert.equal(fetchCalls.length, 0);
});

test('неверный Content-Type и битый JSON отклоняются', async () => {
  const wrongType = new Request('https://proestetic.example/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain', host: 'proestetic.example', 'x-forwarded-for': '10.1.1.1' },
    body: 'hello',
  });
  assert.equal((await POST(wrongType)).status, 415);
  assert.equal((await POST(makeRequest(null, { raw: '{not json' }))).status, 400);
  assert.equal(fetchCalls.length, 0);
});

test('запрос с чужого Origin отклоняется (403)', async () => {
  const res = await POST(makeRequest(validInput(), { headers: { origin: 'https://evil.example' } }));
  assert.equal(res.status, 403);
  assert.equal(fetchCalls.length, 0);
});

test('запрос с собственного Origin принимается', async () => {
  const res = await POST(makeRequest(validInput(), { headers: { origin: 'https://proestetic.example' } }));
  assert.equal(res.status, 200);
});

test('ошибки валидации возвращаются по полям (422) и в Telegram ничего не уходит', async () => {
  const res = await POST(makeRequest({ ...validInput(), phone: '12', consent: false }));
  const data = (await res.json()) as { errors: Record<string, string> };
  assert.equal(res.status, 422);
  assert.ok(data.errors.phone);
  assert.ok(data.errors.consent);
  assert.equal(fetchCalls.length, 0);
});

test('ограничение частоты: шестая заявка с одного IP блокируется (429)', async () => {
  const headers = { 'x-forwarded-for': '203.0.113.7' };
  for (let i = 0; i < 5; i += 1) {
    const ok = await POST(makeRequest(validInput(), { headers }));
    assert.equal(ok.status, 200);
  }
  const blocked = await POST(makeRequest(validInput(), { headers }));
  assert.equal(blocked.status, 429);
});
