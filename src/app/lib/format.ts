const LOCALE_MAP: Record<string, { locale: string; currency: string }> = {
  'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
  en: { locale: 'en-US', currency: 'USD' },
  es: { locale: 'es-ES', currency: 'EUR' },
}

/** Format a currency value respecting the active i18n language (BRL by default). */
export function formatCurrency(value: number, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR']
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value)
}

/** Compact number format, e.g. 2840 -> 2.8k */
export function formatCompact(value: number, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR']
  return new Intl.NumberFormat(cfg.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

/** Locale-aware date format. */
export function formatDate(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR']
  return new Intl.DateTimeFormat(cfg.locale, { dateStyle: 'medium' }).format(new Date(iso))
}

/** Short day+month for time/leave rows (e.g. 12 mai). */
export function formatDayMonth(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR']
  return new Intl.DateTimeFormat(cfg.locale, { day: '2-digit', month: 'short' }).format(new Date(iso))
}

/** Relative time from an ISO timestamp (rough, mock-friendly). */
export function fromNow(iso: string, lang = 'pt-BR'): string {
  const cfg = LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR']
  const rtf = new Intl.RelativeTimeFormat(cfg.locale, { numeric: 'auto' })
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diff / 60000)
  if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute')
  const hours = Math.round(mins / 60)
  if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return rtf.format(-days, 'day')
}

/**
 * Human-readable tenure from an admission date to now, localized.
 * e.g. "3 anos, 2 meses" / "3 years, 2 months".
 */
export function tenure(admissionIso: string, lang = 'pt-BR'): string {
  const start = new Date(admissionIso)
  const now = new Date()
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())
  if (now.getDate() < start.getDate()) months -= 1
  if (months < 0) months = 0
  const years = Math.floor(months / 12)
  const rem = months % 12

  const labels: Record<string, { y: [string, string]; m: [string, string] }> = {
    'pt-BR': { y: ['ano', 'anos'], m: ['mês', 'meses'] },
    en: { y: ['year', 'years'], m: ['month', 'months'] },
    es: { y: ['año', 'años'], m: ['mes', 'meses'] },
  }
  const l = labels[lang] ?? labels['pt-BR']
  const parts: string[] = []
  if (years > 0) parts.push(`${years} ${years === 1 ? l.y[0] : l.y[1]}`)
  if (rem > 0 || years === 0) parts.push(`${rem} ${rem === 1 ? l.m[0] : l.m[1]}`)
  return parts.join(', ')
}
