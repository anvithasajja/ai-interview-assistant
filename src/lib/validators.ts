// src/lib/validators.ts
export const extractEmail = (text: string) => {
  const m = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)
  return m?.[0]
}

export const extractPhone = (text: string) => {
  // tolerant finder: +xx xxxx... or 10–15 digits with spaces/dashes/()
  const m = text.replace(/\s+/g, ' ').match(/(\+?\d[\d ()-]{8,}\d)/)
  return m?.[0]?.trim()
}

export const extractName = (text: string) => {
  // heuristic: first non-empty line not containing email/phone
  if (!text) return undefined
  const firstLines = text.split(/\r?\n/).slice(0, 15)
  for (const line of firstLines) {
    const cleaned = line.replace(/\s+/g, ' ').trim()
    if (!cleaned) continue
    if (extractEmail(cleaned) || extractPhone(cleaned)) continue
    if (cleaned.split(' ').length >= 2 && cleaned.length <= 60) return cleaned
  }
  return undefined
}
