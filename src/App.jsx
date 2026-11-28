import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import ModeSwitch from './components/ModeSwitch.jsx'
import AutoForm from './components/AutoForm.jsx'
import PasswordForm from './components/PasswordForm.jsx'
import DecodeForm from './components/DecodeForm.jsx'
import DecodeResult from './components/DecodeResult.jsx'
import ResultCard from './components/ResultCard.jsx'
import RequestInspector from './components/RequestInspector.jsx'
import HistoryList from './components/HistoryList.jsx'
import { useRangeQuery } from './hooks/useRangeQuery.js'
import { sha1Hex, splitHash } from './utils/sha1.js'
import { normalizeHash } from './utils/validate.js'
import { COMMON_PASSWORDS } from './utils/dictionary.js'

export default function App() {
  // Состояние живёт здесь, потому что оно нужно сразу нескольким компонентам.
  // Сам пароль сюда НЕ попадает: он есть только внутри форм до нажатия кнопки.
  const [mode, setMode] = useState('auto') // 'auto' | 'password' | 'hash' | 'decode'
  const [autoKind, setAutoKind] = useState(null) // что определил режим «Авто»
  const [query, setQuery] = useState(null) // { id, prefix, suffix, mode, prefixOnly }
  const [inputError, setInputError] = useState('')
  const [history, setHistory] = useState([])
  const [decode, setDecode] = useState(null) // итог словарной атаки

  const range = useRangeQuery(query)

  // Совпадение — производное значение: вычисляем, а не храним в отдельном state.
  // В режиме «только префикс» (prefixOnly) совпадение не ищем — показываем весь ящик.
  const match = useMemo(() => {
    if (!query || query.prefixOnly) return null
    return range.items.find((item) => item.suffix === query.suffix) ?? null
  }, [range.items, query])

  // Запрос к API по паролю или хешу (prefixOnly — запросить весь ящик).
  function runQuery({ prefix, suffix, prefixOnly, sourceMode }) {
    setQuery({ id: Date.now(), prefix, suffix, mode: sourceMode, prefixOnly })
    setDecode(null)
  }

  // Словарная атака: хешируем каждый вариант и ищем совпадение. Замеряем время.
  async function runDictionary(targetHash, candidates) {
    setQuery(null)
    setDecode({ status: 'working', found: null, tried: 0 })
    try {
      const start = performance.now()
      let found = null
      let tried = 0
      for (const candidate of candidates) {
        tried++
        if ((await sha1Hex(candidate)) === targetHash) {
          found = candidate
          break // нашли — дальше проверять незачем
        }
      }
      const ms = Math.round(performance.now() - start)
      setDecode({ status: 'done', target: targetHash, found, tried, total: candidates.length, ms })
    } catch (err) {
      setInputError(err.message)
      setDecode(null)
    }
  }

  // Режим «Авто»: сами определяем тип ввода и выбираем действие.
  async function handleAuto(value, kind) {
    setInputError('')
    setAutoKind(kind)
    try {
      if (kind === 'prefix') {
        const prefix = normalizeHash(value)
        runQuery({ prefix, suffix: '', prefixOnly: true, sourceMode: 'auto' })
      } else if (kind === 'hash') {
        // полный хеш -> словарная атака по встроенному словарю
        await runDictionary(normalizeHash(value), COMMON_PASSWORDS)
      } else {
        const { prefix, suffix } = splitHash(await sha1Hex(value)) // пароль -> SHA-1
        runQuery({ prefix, suffix, prefixOnly: false, sourceMode: 'auto' })
      }
    } catch (err) {
      setQuery(null)
      setInputError(err.message)
    }
  }

  // Режимы «Пароль» и «Хеш / префикс».
  async function handleCheck(value) {
    setInputError('')
    try {
      const prefixOnly = mode === 'hash' && value.length === 5
      const hash = prefixOnly ? value : mode === 'hash' ? value.toUpperCase() : await sha1Hex(value)
      const { prefix, suffix } = prefixOnly ? { prefix: value, suffix: '' } : splitHash(hash)
      runQuery({ prefix, suffix, prefixOnly, sourceMode: mode })
    } catch (err) {
      setQuery(null)
      setInputError(err.message)
    }
  }

  function handleRetry() {
    setQuery((prev) => ({ ...prev, id: Date.now() }))
  }

  // Режим «Расшифровка»: словарь (встроенный + файл + свои варианты).
  function handleDecode(targetHash, candidates) {
    setInputError('')
    runDictionary(targetHash, candidates)
  }

  // История: добавляем запись, когда пришёл окончательный ответ по запросу к API.
  // Пишем только префикс и итог — никогда не пароль и не полный хеш.
  useEffect(() => {
    if (!query || range.forId !== query.id || query.prefixOnly) return
    if (range.status !== 'success' && range.status !== 'empty') return
    setHistory((prev) => {
      if (prev.some((item) => item.id === query.id)) return prev
      const entry = {
        id: query.id,
        time: new Date(query.id).toLocaleTimeString('ru-RU'),
        prefix: query.prefix,
        mode: query.mode,
        found: Boolean(match),
        count: match?.count ?? 0,
        total: range.items.length,
      }
      return [entry, ...prev].slice(0, 10)
    })
  }, [query, range, match])

  const busy = range.status === 'loading' || decode?.status === 'working'
  // Результат словарной атаки показываем в «Расшифровке» и в «Авто», когда это хеш.
  const showDecode = mode === 'decode' || (mode === 'auto' && autoKind === 'hash')

  function changeMode(next) {
    setMode(next)
    setAutoKind(null)
  }

  return (
    <div className="app">
      <Header secure={window.isSecureContext} />

      <main className="layout">
        <section className="column">
          <div className="card">
            <h2 className="card__title">1. Ввод</h2>
            <ModeSwitch value={mode} onChange={changeMode} disabled={busy} />
            {mode === 'auto' && <AutoForm key="auto" onAuto={handleAuto} busy={busy} />}
            {mode === 'decode' && (
              <DecodeForm key="decode" onDecode={handleDecode} busy={busy} />
            )}
            {(mode === 'password' || mode === 'hash') && (
              // key={mode}: при смене режима форма создаётся заново и поля очищаются
              <PasswordForm key={mode} mode={mode} onCheck={handleCheck} busy={busy} />
            )}
            {inputError && (
              <p className="alert alert--error" role="alert">
                {inputError}
              </p>
            )}
          </div>

          {showDecode ? (
            <DecodeResult state={decode} />
          ) : (
            <ResultCard
              status={query ? range.status : 'idle'}
              error={range.error}
              prefix={query?.prefix}
              prefixOnly={query?.prefixOnly}
              hash={query && !query.prefixOnly ? query.prefix + query.suffix : ''}
              match={match}
              total={range.items.length}
              onRetry={handleRetry}
            />
          )}
        </section>

        <section className="column">
          <RequestInspector query={query} decodeMode={showDecode} />
        </section>
      </main>

      <HistoryList items={history} onClear={() => setHistory([])} />

      <footer className="footer">
        Проверка по реальной базе утечек паролей (Pwned Passwords API) в реальном времени. Пароль
        хешируется в браузере, на сервер уходят только 5 символов хеша. Ничего не сохраняется в
        localStorage.
      </footer>
    </div>
  )
}
