import { useEffect, useState } from 'react';
import Card from './Card.jsx';
import { fetchRange, describeError } from '../lib/api.js';
import { randomPrefix } from '../lib/hash.js';
import { humanBytes } from '../lib/prefixMath.js';

function measure(result) {
  const fake = result.entries.filter((e) => e.padding).length;
  return { bytes: result.bytes, lines: result.entries.length, fake };
}

export default function PaddingExperiment({ offline, userPrefix }) {
  const [runId, setRunId] = useState(0);
  const [state, setState] = useState({ status: 'idle', rows: [], error: null });

  useEffect(() => {
    if (runId === 0) return undefined;
    const controller = new AbortController();
    const prefixes = [userPrefix || randomPrefix(), randomPrefix(), randomPrefix()];
    setState({ status: 'loading', rows: [], error: null });

    Promise.all(
      prefixes.map(async (prefix) => {
        // allowFallback: false — тәжірибеде padding-сіз «резерв» нәтижені бұрмалар еді
        const opts = { offline, signal: controller.signal, allowFallback: false };
        // Бір префикс үш рет: padding-сіз және padding-пен екі рет
        const [plain, padA, padB] = await Promise.all([
          fetchRange(prefix, { ...opts, padding: false }),
          fetchRange(prefix, { ...opts, padding: true }),
          fetchRange(prefix, { ...opts, padding: true }),
        ]);
        return { prefix, plain: measure(plain), padA: measure(padA), padB: measure(padB) };
      })
    )
      .then((rows) => setState({ status: 'success', rows, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ status: 'error', rows: [], error: describeError(err) });
      });

    return () => controller.abort();
    // Тәуелділікте тек runId бар: тәжірибе батырма басылғанда ғана басталуы керек,
    // ал userPrefix пен offline сол сәттегі мәндерімен алынады.
  }, [runId]);

  return (
    <Card
      id="padding"
      icon="wave"
      className="span-2"
      title="Side-channel тәжірибесі: padding"
      subtitle="HTTPS мазмұнды шифрлайды, бірақ жауаптың ұзындығын жасырмайды"
      explain={{
        what: 'Әр префиксті үш рет сұраймыз: бір рет Add-Padding header-сіз және екі рет онымен. Padding қосулы кезде сервер жауапқа кездейсоқ санды (нақты API-да шамамен 10–200) жалған жол қосады, олардың кездесу саны 0.',
        why: 'Желіні тыңдаған адам HTTPS ішіндегі мәтінді көрмейді, бірақ жауаптың байт санын көреді. Padding-сіз бір префикс әрқашан бірдей өлшеммен келеді, яғни өлшем префикстің «саусақ ізіне» айналады. Padding бар кезде бір префикстің өзі әр жолы әртүрлі өлшеммен келеді. Мұндай ақпарат ағуы side-channel (жанама арна) деп аталады.',
        code: 'PaddingExperiment.jsx → useEffect([runId]) + AbortController; lib/api.js → fetchRange(prefix, { padding })',
      }}
    >
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => setRunId((id) => id + 1)}
        disabled={state.status === 'loading'}
      >
        {state.status === 'loading' ? 'Сұраулар жіберілуде…' : 'Тәжірибені бастау (3 префикс × 3 сұрау)'}
      </button>

      {state.status === 'idle' && (
        <p className="muted">Батырманы басқанда сіздің префиксіңіз бен 2 кездейсоқ префикс тексеріледі.</p>
      )}
      {state.status === 'error' && <p className="msg msg-error">✗ {state.error}</p>}

      {state.status === 'success' && (
        <>
          <div className="table-wrap">
            <table className="k-table">
              <thead>
                <tr><th>Префикс</th><th>Padding жоқ</th><th>Padding · 1-сұрау</th><th>Padding · 2-сұрау</th></tr>
              </thead>
              <tbody>
                {state.rows.map((r) => (
                  <tr key={r.prefix}>
                    <td className="mono">{r.prefix}</td>
                    <td>{humanBytes(r.plain.bytes)}<small className="cell-sub">{r.plain.lines} жол</small></td>
                    <td>{humanBytes(r.padA.bytes)}<small className="cell-sub">+{r.padA.fake} жалған</small></td>
                    <td>{humanBytes(r.padB.bytes)}<small className="cell-sub">+{r.padB.fake} жалған</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted">
            Бір префикстің padding-пен алынған екі жауабын салыстырыңыз: олардың өлшемі әртүрлі. Демек өлшемге қарап префиксті сенімді анықтау мүмкін емес.
            {offline && ' Демо режимде padding браузерде имитацияланады.'}
          </p>
        </>
      )}
    </Card>
  );
}
