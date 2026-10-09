/**
 * Валидация заявки. Используется и в браузере (подсказки под полями),
 * и на сервере (обязательная проверка). Файл не содержит секретов и не зависит от Node.js.
 */

export type LeadInput = {
  name?: unknown;
  phone?: unknown;
  procedure?: unknown;
  date?: unknown;
  time?: unknown;
  comment?: unknown;
  consent?: unknown;
  /** Honeypot: поле скрыто от людей, его заполняют только боты. */
  website?: unknown;
  /** Время открытия формы (мс), нужно для защиты от слишком быстрой отправки. */
  startedAt?: unknown;
};

export type Lead = {
  name: string;
  phone: string;
  procedure: string;
  date: string;
  time: string;
  comment: string;
};

export type ValidationResult =
  | { ok: true; lead: Lead }
  | { ok: false; errors: Partial<Record<keyof Lead | 'consent', string>> };

export const LIMITS = {
  nameMin: 2,
  nameMax: 50,
  commentMax: 500,
  phoneDigitsMin: 10,
  phoneDigitsMax: 15,
} as const;

const NAME_RE = /^[\p{L}\s\-'.]+$/u;
const PHONE_CHARS_RE = /^\+?[\d\s()\-.]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
// Управляющие символы (кроме перевода строки и табуляции) удаляются из комментария.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Приводит телефон к виду +7XXXXXXXXXX (для российских номеров) или +<цифры>. */
export function normalizePhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!PHONE_CHARS_RE.test(trimmed)) return null;
  let digits = trimmed.replace(/\D/g, '');
  if (digits.length < LIMITS.phoneDigitsMin || digits.length > LIMITS.phoneDigitsMax) return null;
  // 8XXXXXXXXXX -> 7XXXXXXXXXX
  if (digits.length === 11 && digits.startsWith('8')) digits = `7${digits.slice(1)}`;
  return `+${digits}`;
}

/** Проверяет дату YYYY-MM-DD: реальная дата, не в прошлом (с допуском на сутки) и не дальше года вперёд. */
export function isAcceptableDate(value: string, now: Date = new Date()): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return false;
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dayMs = 24 * 60 * 60 * 1000;
  if (date.getTime() < todayUtc - dayMs) return false;
  if (date.getTime() > todayUtc + 366 * dayMs) return false;
  return true;
}

/** Переводит YYYY-MM-DD в DD.MM.YYYY для сообщения в Telegram. */
export function formatDateRu(value: string): string {
  if (!DATE_RE.test(value)) return value;
  const [y, m, d] = value.split('-');
  return `${d}.${m}.${y}`;
}

export function validateLead(input: LeadInput, allowedProcedures: readonly string[], now: Date = new Date()): ValidationResult {
  const errors: Partial<Record<keyof Lead | 'consent', string>> = {};

  const name = asString(input.name).replace(CONTROL_CHARS_RE, '').replace(/\s+/g, ' ').trim();
  if (name.length < LIMITS.nameMin) {
    errors.name = `Укажите имя (от ${LIMITS.nameMin} символов)`;
  } else if (name.length > LIMITS.nameMax || !NAME_RE.test(name) || !/\p{L}/u.test(name)) {
    errors.name = 'Имя может содержать только буквы, пробелы и дефис';
  }

  const phoneRaw = asString(input.phone);
  const phone = normalizePhone(phoneRaw);
  if (!phone) {
    errors.phone = 'Укажите номер телефона, например +7 900 000-00-00';
  }

  const procedure = asString(input.procedure).trim() || 'Не выбрано';
  if (procedure !== 'Не выбрано' && !allowedProcedures.includes(procedure)) {
    errors.procedure = 'Выберите процедуру из списка';
  }

  const date = asString(input.date).trim();
  if (date && !isAcceptableDate(date, now)) {
    errors.date = 'Выберите корректную дату (не раньше сегодняшнего дня)';
  }

  const time = asString(input.time).trim();
  if (time && !TIME_RE.test(time)) {
    errors.time = 'Укажите время в формате ЧЧ:ММ';
  }

  const comment = asString(input.comment).replace(CONTROL_CHARS_RE, '').trim();
  if (comment.length > LIMITS.commentMax) {
    errors.comment = `Комментарий не длиннее ${LIMITS.commentMax} символов`;
  }

  if (!(input.consent === true || input.consent === 'true' || input.consent === 'on')) {
    errors.consent = 'Подтвердите согласие на обработку персональных данных';
  }

  if (Object.keys(errors).length > 0 || !phone) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    lead: { name, phone, procedure, date, time, comment },
  };
}
