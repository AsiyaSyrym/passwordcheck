// Разбирает ответ сервера вида
//   0018A45C4D1DEF81644B54AB7F969B88D65:10
//   00D4F6E8FA6EECAD2A3AA415EEC418D38EC:2
// в массив объектов { suffix, count }.
const LINE = /^([0-9A-F]{35}):(\d+)$/

export function parseRange(text) {
  const trimmed = text.trim()
  // Если вместо данных пришла HTML-страница (например, страница ошибки),
  // это не данные — считаем ответ пустым.
  if (trimmed === '' || trimmed.startsWith('<')) return []

  return trimmed
    .split(/\r?\n/)
    .map((line) => LINE.exec(line.trim().toUpperCase()))
    .filter(Boolean) // отбрасываем строки неверного формата
    .map(([, suffix, count]) => ({ suffix, count: Number(count) }))
    .filter((item) => item.count > 0) // count 0 — «пустышки» (padding)
}
