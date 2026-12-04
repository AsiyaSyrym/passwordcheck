import Icon from './Icon.jsx';

/** Осы сессияның статистикасы (серверсіз, тек тарихтан есептеледі) */
export default function SessionStats({ items }) {
  const total = items.length;
  const leaked = items.filter((e) => e.count > 0).length;
  const share = total ? leaked / total : 0;

  let risk = { label: 'Деректер жоқ', tone: 'muted' };
  if (total) {
    if (share >= 0.5) risk = { label: 'Жоғары', tone: 'bad' };
    else if (share > 0) risk = { label: 'Орташа', tone: 'warn' };
    else risk = { label: 'Төмен', tone: 'good' };
  }

  return (
    <section className="session" aria-labelledby="session-title">
      <div className="session-head">
        <h3 id="session-title">Осы сессияның статистикасы</h3>
        {/* Браузердің басып шығару терезесі арқылы PDF ретінде сақтауға болады */}
        <button type="button" className="btn btn-outline" onClick={() => window.print()} disabled={total === 0}>
          Есепті жүктеу (PDF)
        </button>
      </div>
      <div className="session-grid">
        <div>
          <span className="session-icon tone-blue"><Icon name="chart" /></span>
          <span><small>Тексерілген құпиясөздер</small><b>{total}</b></span>
        </div>
        <div>
          <span className="session-icon tone-red"><Icon name="alert" /></span>
          <span><small>Тараған құпиясөздер</small><b>{leaked}</b></span>
        </div>
        <div>
          <span className="session-icon tone-amber"><Icon name="shield" /></span>
          <span><small>Жалпы қауіп деңгейі</small><b className={`risk-text-${risk.tone}`}>{risk.label}</b></span>
        </div>
      </div>
    </section>
  );
}
