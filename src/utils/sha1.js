// Считает SHA-1 от строки прямо в браузере (Web Crypto API).
// Возвращает 40 шестнадцатеричных символов в ВЕРХНЕМ регистре,
// потому что сервер присылает суффиксы именно так.
export async function sha1Hex(text) {
  if (!globalThis.crypto?.subtle) {
    // crypto.subtle есть только в «безопасном контексте»: https или localhost.
    throw new Error(
      'crypto.subtle недоступен: откройте страницу через https или localhost (npm run dev), а не как file://',
    )
  }
  const bytes = new TextEncoder().encode(text) // строка -> байты UTF-8
  const buffer = await crypto.subtle.digest('SHA-1', bytes) // байты -> 20 байт хеша
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, '0')) // каждый байт -> 2 hex-символа
    .join('')
    .toUpperCase()
}

// Делит хеш на две части: 5 символов уходят на сервер, 35 остаются у нас.
export function splitHash(hash) {
  return { prefix: hash.slice(0, 5), suffix: hash.slice(5) }
}
