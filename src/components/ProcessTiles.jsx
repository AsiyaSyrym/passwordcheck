import Icon from './Icon.jsx';

/** Алгоритмнің 4 қадамы — тексеру панелінің астындағы шағын плиткалар */
export default function ProcessTiles({ hash, prefix, status, realNeighbors }) {
  const tiles = [
    { id: 'sha', icon: 'hash', tone: 'violet', title: 'SHA-1 хеші', text: hash ? `${hash.slice(0, 8)}…` : 'Браузерде есептеледі', done: Boolean(hash) },
    { id: 'send', icon: 'send', tone: 'green', title: '5 символ', text: prefix ? `«${prefix}» жіберілді` : 'Серверге жіберіледі', done: Boolean(prefix) },
    { id: 'list', icon: 'database', tone: 'blue', title: 'Хештер тізімі', text: status === 'success' ? `${realNeighbors} хеш алынды` : 'Серверден алынады', done: status === 'success' },
    { id: 'cmp', icon: 'check', tone: 'purple', title: 'Салыстыру', text: status === 'success' ? 'Браузерде орындалды' : 'Браузерде орындалады', done: status === 'success' },
  ];

  return (
    <ul className="tiles" aria-label="Тексеру қадамдары">
      {tiles.map((t) => (
        <li key={t.id} className={`tile ${t.done ? 'is-done' : ''}`}>
          <span className={`tile-icon tone-${t.tone}`}><Icon name={t.icon} /></span>
          <b>{t.title}</b>
          <span>{t.text}</span>
        </li>
      ))}
    </ul>
  );
}
