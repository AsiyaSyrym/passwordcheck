// Итог режима «Расшифровка» (словарная атака).
// Props: state — { status, target, found, tried, total, ms } или null.
//   status: 'idle' | 'working' | 'done'
//   found: совпавший пароль или null; tried: сколько проверено;
//   total: размер словаря; ms: время в миллисекундах.
export default function DecodeResult({ state }) {
  if (!state || state.status === 'idle') {
    return (
      <div className="card">
        <h2 className="card__title">2. Результат расшифровки</h2>
        <p className="muted">Введите хеш и запустите словарную атаку — покажем, какой пароль подошёл.</p>
      </div>
    )
  }

  if (state.status === 'working') {
    return (
      <div className="card">
        <h2 className="card__title">2. Результат расшифровки</h2>
        <p className="loading">
          <span className="spinner" aria-hidden="true" /> Перебираем словарь…
        </p>
      </div>
    )
  }

  const tone = state.found ? 'ok' : 'warn'
  return (
    <div className={`card result result--${tone}`} aria-live="polite">
      <h2 className="card__title">2. Результат расшифровки</h2>

      {state.found ? (
        <>
          <p className="result__title">Пароль найден</p>
          <p className="label">Этому хешу соответствует пароль:</p>
          <p className="result__hash">{state.found}</p>
        </>
      ) : (
        <>
          <p className="result__title">Пароль не найден в словаре</p>
          <p>
            Ни один из проверенных паролей не дал нужный хеш. Можно расширить словарь или загрузить
            свой файл. SHA-1 нельзя обратить, поэтому подобрать пароль можно только перебором.
          </p>
        </>
      )}

      <dl className="stats">
        <div>
          <dt>Проверено</dt>
          <dd>
            {state.tried} из {state.total}
          </dd>
        </div>
        <div>
          <dt>Время</dt>
          <dd>{state.ms} мс</dd>
        </div>
        <div>
          <dt>Скорость</dt>
          <dd>{state.ms > 0 ? Math.round((state.tried / state.ms) * 1000).toLocaleString('ru-RU') : '—'} хеш/с</dd>
        </div>
      </dl>
    </div>
  )
}
