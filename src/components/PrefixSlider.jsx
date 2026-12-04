import { useState } from 'react';
import Card from './Card.jsx';
import {
  bucketStats,
  estimateTotal,
  humanBytes,
  humanNumber,
  DEFAULT_TOTAL_ESTIMATE,
} from '../lib/prefixMath.js';

const KS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function PrefixSlider({ realNeighbors, offline }) {
  const [k, setK] = useState(5);

  const measured = !offline ? estimateTotal(realNeighbors) : null;
  const total = measured ?? DEFAULT_TOTAL_ESTIMATE;
  const current = bucketStats(k, total);

  return (
    <Card
      id="slider"
      icon="chart"
      title="Неге дәл 5 таңба? Префикс ұзындығының слайдері"
      subtitle="Құпиялылық пен трафик арасындағы тепе-теңдік"
      className="span-2"
      explain={{
        what: 'Әр hex таңбаның 16 мәні бар, сондықтан k таңбалы префикс 16^k «қоржын» береді. Базадағы барлық хештер осы қоржындарға бөлінеді. Бір қоржындағы хештер саны — сіз жасырынатын топтың мөлшері.',
        why: 'Таңба аз болса, топ үлкен, бірақ жауап мегабайттарға жетеді. Таңба көп болса (8+), топта орташа 1-ден аз хеш қалады, яғни сервер сіздің хешіңізді нақты анықтайды. 5 таңба — ~1 млн қоржын, әрқайсысында ~2000 хеш: топ үлкен, ал жауап небәрі ~80 КБ.',
        code: 'lib/prefixMath.js → bucketCount(k) = 16^k, estimateTotal(), bucketStats(k, total)',
      }}
    >
      <p className="muted">
        Базадағы хештер саны: <b>{humanNumber(total)}</b>{' '}
        {measured
          ? `(нақты жауаптан бағаланды: ${realNeighbors} × 16⁵)`
          : '(шартты мән — нақты API-мен тексергенде өзі есептеледі)'}
      </p>

      <label htmlFor="k-range" className="slider-label">
        Серверге жіберілетін таңба саны: <b className="big">{k}</b>
      </label>
      <input
        id="k-range"
        type="range"
        min="1"
        max="10"
        step="1"
        value={k}
        onChange={(e) => setK(Number(e.target.value))}
      />

      <div className="stats stats-4">
        <div className="stat"><span>Қоржындар (16^{k})</span><b>{humanNumber(current.buckets)}</b></div>
        <div className="stat"><span>Бір қоржындағы хеш</span><b>{humanNumber(current.avgNeighbors)}</b></div>
        <div className="stat"><span>Жауап өлшемі</span><b>{humanBytes(current.responseBytes)}</b></div>
        <div className={`stat verdict-${current.verdict.level}`}><span>Қорытынды</span><b className="small">{current.verdict.text}</b></div>
      </div>

      <div className="table-wrap">
        <table className="k-table">
          <thead>
            <tr><th>k</th><th>Қоржын</th><th>Топ мөлшері</th><th>Жауап</th><th>Баға</th></tr>
          </thead>
          <tbody>
            {KS.map((n) => {
              const s = bucketStats(n, total);
              return (
                <tr key={n} className={n === k ? 'is-current' : ''} onClick={() => setK(n)}>
                  <td>{n}</td>
                  <td>{humanNumber(s.buckets)}</td>
                  <td>{humanNumber(s.avgNeighbors)}</td>
                  <td>{humanBytes(s.responseBytes)}</td>
                  <td><span className={`dot dot-${s.verdict.level}`} aria-hidden="true" />{s.verdict.level === 'good' ? 'жақсы' : s.verdict.level === 'warn' ? 'ымыра' : 'қауіпті'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
