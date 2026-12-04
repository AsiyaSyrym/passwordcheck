import { useState } from 'react';
import Card from './Card.jsx';

const PAGE = 12;

export default function NeighborsList({ status, entries, suffix, prefix }) {
  const [limit, setLimit] = useState(PAGE);
  const [hidePadding, setHidePadding] = useState(false);

  const filtered = hidePadding ? entries.filter((e) => !e.padding) : entries;
  const visible = filtered.slice(0, limit);
  const mineIndex = filtered.findIndex((e) => e.suffix === suffix && !e.padding);
  // Өз жолымыз бірінші бетте болмаса да, оны тізімде көрсетеміз
  if (mineIndex >= limit) visible.push(filtered[mineIndex]);

  const realCount = entries.filter((e) => !e.padding).length;

  return (
    <Card
      id="attacker"
      icon="list"
      step="4"
      title="Хакер көзімен: сервер көретін көршілер"
      subtitle={prefix ? `«${prefix}» префиксіне сәйкес келетін барлық суффикстер` : 'Тексеруден кейін мұнда тізім шығады'}
      explain={{
        what: 'Сервер бір префикске сәйкес келетін БАРЛЫҚ суффикстерді қайтарады. Сіздің суффиксіңіз (егер ағып кеткен болса) солардың бірі, бірақ сервер қайсысы екенін білмейді.',
        why: 'Сұрауды тыңдаған адам немесе сервердің өзі сізді осы топтың ішінен ажырата алмайды. Санауы 0 жолдар — padding: жауап ұзындығын жасыру үшін қосылған жалған жолдар.',
        code: 'NeighborsList.jsx → entries.map(e => <tr key={e.suffix}>), useState(limit), useState(hidePadding)',
      }}
    >
      {status !== 'success' ? (
        <p className="muted">Әзірге деректер жоқ.</p>
      ) : (
        <>
          <div className="list-tools">
            <span className="muted">
              Барлығы: {entries.length} · нақты: {realCount} · толтырма: {entries.length - realCount}
            </span>
            <label className="check">
              <input type="checkbox" checked={hidePadding} onChange={(e) => setHidePadding(e.target.checked)} />
              Толтырма жолдарды жасыру
            </label>
          </div>

          {filtered.length === 0 ? (
            <p className="muted">Көрсететін жол жоқ.</p>
          ) : (
            <div className="table-wrap">
              <table className="neighbors mono">
                <thead>
                  <tr><th>Суффикс (35 таңба)</th><th>Кездесу саны</th></tr>
                </thead>
                <tbody>
                  {visible.map((e) => {
                    const mine = e.suffix === suffix && !e.padding;
                    return (
                      <tr key={e.suffix} className={mine ? 'is-mine' : e.padding ? 'is-pad' : ''}>
                        <td>{e.suffix}{mine && <span className="tag">← сіздікі</span>}</td>
                        <td>{e.padding ? '0 · толтырма' : e.count.toLocaleString('ru-RU')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {limit < filtered.length && (
            <button type="button" className="btn btn-ghost btn-block" onClick={() => setLimit((l) => l + PAGE * 4)}>
              Тағы көрсету ({filtered.length - limit} жол қалды)
            </button>
          )}
        </>
      )}
    </Card>
  );
}
