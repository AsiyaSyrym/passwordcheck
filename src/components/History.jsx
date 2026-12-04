import Card from './Card.jsx';

/** Қауіп деңгейі: кездесу саны мен күш бағасынан есептеледі */
export function riskLevel(entry) {
  if (entry.count >= 1_000_000) return { label: 'Өте жоғары', tone: 'bad' };
  if (entry.count > 0) return { label: 'Жоғары', tone: 'bad' };
  if (entry.score !== null && entry.score < 40) return { label: 'Орташа', tone: 'warn' };
  return { label: 'Төмен', tone: 'good' };
}

function formatTime(date) {
  return date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export default function History({ items }) {
  return (
    <Card
      id="history"
      icon="clock"
      title="Соңғы тексерулер"
      subtitle="Тек осы бетте, жадта сақталады. Бетті жаңартқанда өшеді"
      explain={{
        what: 'Осы сессиядағы тексерулер тізімі. Әр жолда уақыт, құпия сөздің ұзындығы, серверге кеткен префикс және нәтиже бар.',
        why: 'Құпия сөздің өзі тарихта сақталмайды: тек ұзындығы көрсетіледі. Тізім localStorage-қа жазылмайды, тек React state-те тұрады, сондықтан бетті жабу оны толық өшіреді.',
        code: 'App.jsx → useState(history), useEffect(); History.jsx → items.map(e => <tr key={e.id}>), riskLevel()',
      }}
    >
      {items.length === 0 ? (
        <div className="empty">
          <p><b>Әзірге тексеру жоқ</b></p>
          <p className="muted">Құпиясөзді тексерсеңіз, нәтижесі осы кестеге қосылады.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="history">
            <thead>
              <tr><th>Уақыты</th><th>Құпиясөз</th><th>Префикс</th><th>Нәтиже</th><th>Кездесу саны</th><th>Қауіп деңгейі</th></tr>
            </thead>
            <tbody>
              {items.map((e) => {
                const risk = riskLevel(e);
                return (
                  <tr key={e.id}>
                    <td>{formatTime(e.time)}</td>
                    <td className="mono">{'•'.repeat(Math.min(e.length, 12))} <small className="muted">({e.length})</small></td>
                    <td className="mono">{e.prefix}</td>
                    <td><span className={`pill ${e.count ? 'pill-bad' : 'pill-good'}`}>{e.count ? 'Тараған' : 'Табылмады'}</span></td>
                    <td>{e.count.toLocaleString('ru-RU')}</td>
                    <td><span className={`risk risk-${risk.tone}`}>{risk.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
