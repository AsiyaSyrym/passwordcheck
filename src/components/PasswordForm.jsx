import { useState } from 'react'
import {
  DEFAULT_PREFIX,
  MAX_LENGTH,
  buildHash,
  normalizeHash,
  validateHashInput,
  validatePassword,
} from '../utils/validate.js'

// Форма для режимов «Пароль» и «Хеш / префикс».
// Поля контролируемые: значения input всегда равны state.
// Props: mode — 'password' или 'hash', onCheck(value) — что делать с вводом,
// busy — идёт ли запрос.
export default function PasswordForm({ mode, onCheck, busy }) {
  const [value, setValue] = useState('')
  const [prefix, setPrefix] = useState(DEFAULT_PREFIX)
  const [visible, setVisible] = useState(false)
  const [touched, setTouched] = useState(false)

  const isHash = mode === 'hash'
  const hashLength = normalizeHash(value).length
  const needsPrefix = isHash && hashLength === 35 // ввели только хвост — нужен префикс
  // ошибка вычисляется при каждом рендере, отдельный state для неё не нужен
  const error = isHash ? validateHashInput(value, prefix) : validatePassword(value)
  const showError = touched && error !== ''

  function handleSubmit(e) {
    e.preventDefault() // не перезагружать страницу
    setTouched(true)
    if (error) return
    onCheck(isHash ? buildHash(value, prefix) : value)
    if (!isHash) setValue('') // пароль не держим в памяти дольше, чем нужно
    setTouched(false)
  }

  let hint = 'Пароль не отправляется: в браузере считается SHA-1, и наружу уходят только первые 5 символов.'
  if (isHash) {
    if (hashLength === 5) hint = 'Это префикс — покажем все хеши из этого ящика реальной базы.'
    else hint = '5 символов — весь ящик; 40 — проверка полного хеша; 35 — хвост (нужен префикс).'
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="form__label" htmlFor="secret">
        {isHash ? 'SHA-1 хеш или префикс (5 символов)' : 'Пароль для проверки'}
      </label>
      <div className="form__row">
        <input
          id="secret"
          className={showError ? 'input input--invalid' : 'input'}
          type={isHash || visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => setTouched(true)}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={showError}
          aria-describedby="secret-help"
          placeholder={isHash ? '44566  или  445660368661C756801F91EBBA8BFAFFDBAB43F5' : 'например, ayagoz123*'}
        />
        <button className="button" type="submit" disabled={busy}>
          {busy ? 'Проверяем…' : isHash && hashLength === 5 ? 'Открыть' : 'Проверить'}
        </button>
      </div>

      {needsPrefix && (
        <div className="form__prefix">
          <label htmlFor="prefix">Префикс (ящик), первые 5 символов хеша:</label>
          <input
            id="prefix"
            className="input input--short"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            maxLength={5}
            spellCheck={false}
            autoComplete="off"
          />
        </div>
      )}

      <div className="form__meta">
        {isHash ? (
          <span />
        ) : (
          <label className="checkbox">
            <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
            Показать пароль
          </label>
        )}
        <span className={!isHash && value.length > MAX_LENGTH ? 'counter counter--over' : 'counter'}>
          {isHash ? `${hashLength}/40` : `${value.length}/${MAX_LENGTH}`}
        </span>
      </div>

      <p
        id="secret-help"
        className={showError ? 'form__error' : 'form__hint'}
        role={showError ? 'alert' : undefined}
      >
        {showError ? error : hint}
      </p>
    </form>
  )
}
