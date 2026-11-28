import { rangeUrl } from '../hooks/useRangeQuery.js'

// Экран «что именно ушло на сервер». Prop query — текущая проверка
// (prefix и suffix хеша) или null.
export default function RequestInspector({ query, decodeMode }) {
  if (decodeMode) {
    return (
      <div className="card">
        <h2 className="card__title">3. Что ушло на сервер</h2>
        <p className="muted">
          В режиме расшифровки запросов к серверу нет: все варианты хешируются и сравниваются прямо в
          браузере. Наружу ничего не уходит.
        </p>
      </div>
    )
  }
  if (!query) {
    return (
      <div className="card">
        <h2 className="card__title">3. Что ушло на сервер</h2>
        <p className="muted">После проверки здесь будет видно, какая часть хеша отправлена.</p>
      </div>
    )
  }

  const url = rangeUrl(query.prefix)
  const label = query.prefixOnly
    ? 'Префикс (ящик), который вы запросили'
    : query.mode === 'hash'
      ? 'Введённый SHA-1 хеш'
      : 'SHA-1 вашего пароля'

  return (
    <div className="card">
      <h2 className="card__title">3. Что ушло на сервер</h2>

      <p className="label">{label}</p>
      <p className="hash">
        <span className="hash__prefix">{query.prefix}</span>
        <span className="hash__suffix">{query.suffix}</span>
      </p>
      <ul className="legend">
        <li>
          <span className="dot dot--sent" /> 5 символов — отправлены
        </li>
        {!query.prefixOnly && (
          <li>
            <span className="dot dot--kept" /> 35 символов — остались в браузере
          </li>
        )}
      </ul>

      <p className="label">Запрос к реальной базе утечек</p>
      <a className="request" href={url} target="_blank" rel="noreferrer">
        GET {url}
      </a>

      <details className="explain">
        <summary>Почему 5 символов недостаточно, чтобы узнать пароль?</summary>
        <p>
          5 шестнадцатеричных символов — это 16⁵ = 1 048 576 разных «корзин». В одну корзину попадают
          все хеши, которые начинаются так же, — их сотни. Сервер видит только номер корзины и не
          знает, какой из сотен хешей ваш. Сравнение остатка (35 символов) происходит у вас в
          браузере, сервер его не видит.
        </p>
        <p>
          Сам пароль по хешу обратно не вычислить: SHA-1 — односторонняя функция. А по 5 символам
          — тем более: под этот префикс подходит бесконечно много паролей.
        </p>
      </details>
    </div>
  )
}
