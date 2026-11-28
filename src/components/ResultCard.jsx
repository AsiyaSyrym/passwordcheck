// Карточка результата. Показывает одно из состояний запроса:
// idle, loading, error, empty, success (найден / не найден).
export default function ResultCard({ status, error, prefix, prefixOnly, hash, match, total, onRetry }) {
  let tone = 'neutral'
  let title = ''
  let body = null

  if (status === 'idle') {
    title = 'Ожидание'
    body = <p>Введите пароль и нажмите «Проверить».</p>
  } else if (prefixOnly && (status === 'success' || status === 'empty')) {
    // Режим «только префикс»: показываем, сколько хешей в ящике, без поиска совпадения.
    tone = 'neutral'
    title = `Ящик ${prefix}`
    body = (
      <p>
        В этом ящике реальной базы <strong>{total}</strong>{' '}
        {total === 1 ? 'хеш' : 'хешей'}. Введите полный хеш или пароль, чтобы проверить конкретный.
      </p>
    )
  } else if (status === 'loading') {
    title = 'Загрузка…'
    body = (
      <p className="loading">
        <span className="spinner" aria-hidden="true" /> Запрашиваем все хеши с префиксом{' '}
        <code>{prefix}</code>
      </p>
    )
  } else if (status === 'error') {
    tone = 'warn'
    title = 'Ошибка запроса'
    body = (
      <>
        <p>{error}</p>
        <button className="button button--ghost" type="button" onClick={onRetry}>
          Повторить
        </button>
      </>
    )
  } else if (status === 'empty') {
    tone = 'ok'
    title = 'В базе нет ни одного похожего хеша'
    body = (
      <p>
        Для префикса <code>{prefix}</code> сервер ничего не вернул. Значит, этого пароля нет в базе
        утечек.
      </p>
    )
  } else if (match) {
    tone = 'bad'
    title = 'Найден в реальной базе утечек'
    body = (
      <>
        <p className="label">SHA-1 хеш найден в базе:</p>
        <p className="result__hash">{hash}</p>
        <p>
          Этот пароль встречался в известных утечках{' '}
          <strong>{match.count.toLocaleString('ru-RU')}</strong> раз. Он известен злоумышленникам —
          не используйте его.
        </p>
      </>
    )
  } else {
    tone = 'ok'
    title = 'В утечках не найден'
    body = (
      <>
        {hash && (
          <>
            <p className="label">Полный SHA-1 хеш:</p>
            <p className="result__hash result__hash--ok">{hash}</p>
          </>
        )}
        <p>
          Сервер прислал <strong>{total}</strong> хешей с префиксом <code>{prefix}</code>, вашего
          среди них нет. Совпадений в известных утечках: <strong>0</strong>.
        </p>
      </>
    )
  }

  return (
    <div className={`card result result--${tone}`} aria-live="polite">
      <h2 className="card__title">2. Результат</h2>
      <p className="result__title">{title}</p>
      {body}
    </div>
  )
}
