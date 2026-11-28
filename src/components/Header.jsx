// Шапка. Prop secure — открыта ли страница в безопасном контексте
// (https или localhost). Без него crypto.subtle не работает.
export default function Header({ secure }) {
  return (
    <header className="header">
      <div className="header__logo" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="44" height="44">
          <path
            d="M32 4 8 13v17c0 15 10 26 24 30 14-4 24-15 24-30V13L32 4z"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <rect x="22" y="29" width="20" height="15" rx="3" fill="currentColor" />
          <path d="M26 29v-5a6 6 0 0 1 12 0v5" fill="none" stroke="currentColor" strokeWidth="4" />
        </svg>
      </div>
      <div>
        <h1 className="header__title">Проверка пароля по базе утечек</h1>
        <p className="header__subtitle">
          k-anonymity: сервер получает 5 символов хеша и не узнаёт, какой пароль вы проверили
        </p>
      </div>
      <span className={secure ? 'badge badge--ok' : 'badge badge--bad'}>
        {secure ? 'Безопасный контекст' : 'Нет https — хеширование недоступно'}
      </span>
    </header>
  )
}
