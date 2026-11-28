import { useState } from 'react'
import { detectInput } from '../utils/validate.js'

// Подсказка: что система поняла из ввода (показывается вживую).
const KIND = {
  password: { tag: 'Пароль', hint: 'посчитаем SHA-1 и проверим в реальной базе утечек' },
  prefix: { tag: 'Префикс (5)', hint: 'запросим весь ящик из реальной базы по этим 5 символам' },
  hash: { tag: 'SHA-1 хеш (40)', hint: 'подберём пароль по встроенному словарю (словарная атака)' },
}

// Единое поле ввода с автоопределением. Props: onAuto(value, kind), busy.
export default function AutoForm({ onAuto, busy }) {
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)

  const trimmed = value.trim()
  const kind = trimmed ? detectInput(value) : null
  const showError = touched && !trimmed

  function handleSubmit(e) {
    e.preventDefault()
    setTouched(true)
    if (!trimmed) return
    onAuto(value, kind)
    if (kind === 'password') setValue('') // пароль не держим в памяти дольше, чем нужно
    setTouched(false)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="form__label" htmlFor="auto">
        Пароль, префикс (5 символов) или SHA-1 хеш (40 символов)
      </label>
      <div className="form__row">
        <input
          id="auto"
          className={showError ? 'input input--invalid' : 'input'}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => setTouched(true)}
          autoComplete="off"
          spellCheck={false}
          placeholder="ayagoz123*  ·  44566  ·  5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8"
        />
        <button className="button" type="submit" disabled={busy}>
          {busy ? 'Проверяем…' : 'Проверить'}
        </button>
      </div>

      {kind && (
        <p className="detect">
          Определено: <span className="detect__tag">{KIND[kind].tag}</span> — {KIND[kind].hint}
        </p>
      )}

      <p className={showError ? 'form__error' : 'form__hint'} role={showError ? 'alert' : undefined}>
        {showError
          ? 'Введите пароль, 5 символов префикса или полный хеш'
          : 'Система сама определит тип по длине и символам. Для своего словаря используйте режим «Расшифровка».'}
      </p>
    </form>
  )
}
