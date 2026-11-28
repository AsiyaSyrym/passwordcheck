import { useEffect, useState } from 'react'
import { parseRange } from '../utils/parseRange.js'

// Реальная база утечек паролей (Have I Been Pwned — Pwned Passwords).
// Пример ответа: https://api.pwnedpasswords.com/range/44566
// Ключ не нужен, CORS разрешён — браузер может обращаться напрямую.
const API_URL = import.meta.env.VITE_RANGE_API_URL ?? 'https://api.pwnedpasswords.com/range/'

export const rangeUrl = (prefix) => `${API_URL}${prefix}`

const IDLE = { status: 'idle', items: [], error: '', forId: null }
const LOADING = { status: 'loading', items: [], error: '' }

// Хук делает запрос к API, когда меняется query = { id, prefix, suffix }.
// Состояния: idle -> loading -> success | empty | error.
export function useRangeQuery(query) {
  const [state, setState] = useState(IDLE)

  useEffect(() => {
    if (!query) return // ещё ничего не проверяли

    const controller = new AbortController()
    const forId = query.id // к какой проверке относится результат
    setState({ ...LOADING, forId })

    fetch(rangeUrl(query.prefix), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Сервер ответил с ошибкой ${res.status}`)
        return res.text()
      })
      .then((text) => {
        const items = parseRange(text)
        setState({ status: items.length ? 'success' : 'empty', items, error: '', forId })
      })
      .catch((err) => {
        if (err.name === 'AbortError') return // запрос отменили сами — это не ошибка
        setState({
          status: 'error',
          items: [],
          error:
            err.message === 'Failed to fetch'
              ? 'Нет связи с сервером базы утечек. Проверьте интернет.'
              : err.message,
          forId,
        })
      })

    // Очистка: если пользователь запустил новую проверку или ушёл со страницы
    // раньше, чем пришёл ответ, старый запрос отменяется и не перезапишет
    // состояние устаревшими данными.
    return () => controller.abort()
  }, [query])

  // Пока эффект ещё не успел запуститься для новой проверки, в state лежит
  // результат прошлой. Чтобы не показать его даже на один кадр, сверяем id.
  if (query && state.forId !== query.id) return { ...LOADING, forId: query.id }
  return state
}
