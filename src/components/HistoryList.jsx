// История проверок за текущий сеанс (только в памяти, без localStorage).
// Props: items — массив записей, onClear — очистить историю.
export default function HistoryList({ items, onClear }) {
  return (
    <section className="card history">
      <div className="history__head">
        <h2 className="card__title">История проверок</h2>
        {items.length > 0 && (
          <button className="button button--ghost" type="button" onClick={onClear}>
            Очистить
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="muted">Пока пусто. Пароли здесь не показываются — только префикс и итог.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Время</th>
              <th>Префикс</th>
              <th>Ввод</th>
              <th>Соседей</th>
              <th>Итог</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.time}</td>
                <td>
                  <code>{item.prefix}</code>
                </td>
                <td>{item.mode === 'hash' ? 'SHA-1 хеш' : 'пароль'}</td>
                <td>{item.total}</td>
                <td className={item.found ? 'text-bad' : 'text-ok'}>
                  {item.found ? `найден (${item.count.toLocaleString('ru-RU')})` : 'не найден'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
