import { useRef, useState } from 'react';
import Card from './Card.jsx';
import { sha1Hex, splitHash, findSuffix } from '../lib/hash.js';
import { fetchRange, describeError } from '../lib/api.js';
import { detectInput, TYPE_LABEL, PASSWORD, PREFIX, FULL_HASH } from '../lib/detect.js';
import { BUILTIN_DICTIONARY, dictionaryAttack, parseWordlist } from '../lib/dictionary.js';

const EMPTY = { status: 'idle', mode: null, data: null, error: null };

export default function Converter() {
  const [value, setValue] = useState('');
  const [state, setState] = useState(EMPTY);
  const [customWords, setCustomWords] = useState(null); // жүктелген сөздік
  const [customName, setCustomName] = useState('');
  const abortRef = useRef(null);

  const trimmed = value.trim();
  const detected = trimmed ? detectInput(trimmed) : null;
  const words = customWords ?? BUILTIN_DICTIONARY;

  async function run(event) {
    event?.preventDefault();
    if (!trimmed) {
      setState({ ...EMPTY, status: 'error', error: 'Құпиясөз, префикс немесе хеш енгізіңіз' });
      return;
    }
    // Алдыңғы сұрауды тоқтатамыз (AbortController)
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const mode = detectInput(trimmed);
    setState({ status: 'loading', mode, data: null, error: null });

    try {
      if (mode === PASSWORD) {
        const hash = await sha1Hex(trimmed);
        const { prefix, suffix } = splitHash(hash);
        const res = await fetchRange(prefix, { padding: true, offline: false, signal: controller.signal });
        const match = findSuffix(res.entries, suffix);
        setState({
          status: 'success', mode, error: null,
          data: { hash, prefix, suffix, count: match?.count ?? 0, neighbors: res.entries.filter((e) => !e.padding).length, original: trimmed },
        });
      } else if (mode === PREFIX) {
        const prefix = trimmed.toUpperCase();
        const res = await fetchRange(prefix, { padding: true, offline: false, signal: controller.signal });
        const real = res.entries.filter((e) => !e.padding);
        const top = [...real].sort((a, b) => b.count - a.count).slice(0, 10);
        setState({ status: 'success', mode, error: null, data: { prefix, total: real.length, top } });
      } else {
        // FULL_HASH: API-дан кездесу санын аламыз + сөздік шабуылын жүргіземіз
        const hash = trimmed.toUpperCase();
        const { prefix, suffix } = splitHash(hash);
        const res = await fetchRange(prefix, { padding: true, offline: false, signal: controller.signal });
        const match = findSuffix(res.entries, suffix);
        const attack = await dictionaryAttack(hash, words);
        setState({
          status: 'success', mode, error: null,
          data: { hash, prefix, count: match?.count ?? 0, neighbors: res.entries.filter((e) => !e.padding).length, attack, dictSize: words.length },
        });
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      setState({ status: 'error', mode, data: null, error: describeError(err) });
    }
  }

  function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomWords(parseWordlist(String(reader.result)));
      setCustomName(file.name);
    };
    reader.readAsText(file);
  }

  const d = state.data;

  return (
    <Card
      id="converter"
      icon="key"
      title="Әмбебап тексеру: құпиясөз · префикс · хеш"
      subtitle="Нақты Have I Been Pwned базасымен жұмыс істейді. Не енгізілгені өзі анықталады"
      className="span-2"
      explain={{
        what: 'Бір өріс үш нәрсені қабылдайды: кез келген құпиясөз, 5 таңбалы префикс немесе толық 40 таңбалы SHA-1 хеш. Түрі detectInput() арқылы автоматты анықталады. Құпиясөз енгізілсе, SHA-1 есептеледі; барлық жағдайда нақты API-ға префикс жіберіледі.',
        why: 'SHA-1-ді математикалық түрде кері шешу мүмкін емес. Сондықтан толық хештен құпиясөзді табу үшін сөздік шабуылы қолданылады: сөздіктегі әр сөздің хеші есептеліп, берілген хешпен салыстырылады. Бұл салыстыру тек браузерде жүреді.',
        code: 'lib/detect.js → detectInput(); lib/dictionary.js → dictionaryAttack(); Converter.jsx → run()',
      }}
    >
      <form className="conv-form" onSubmit={run} noValidate>
        <div className="pw-row">
          <input
            className="input mono"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="ayagoz123*  немесе  44566  немесе  0368661C7568…"
            autoComplete="off"
            spellCheck={false}
            aria-label="Құпиясөз, префикс немесе хеш"
          />
          <button type="submit" className="btn btn-primary" disabled={state.status === 'loading'}>
            {state.status === 'loading' ? 'Тексерілуде…' : 'Тексеру'}
          </button>
        </div>
        {detected && (
          <p className="conv-detect">
            Анықталды: <b>{TYPE_LABEL[detected]}</b>
          </p>
        )}
      </form>

      {state.status === 'error' && <p className="msg msg-error">✗ {state.error}</p>}

      {state.status === 'success' && state.mode === PASSWORD && d && (
        <div className="conv-out">
          <p className="conv-row"><span>Құпиясөз</span><b className="mono">{d.original}</b></p>
          <p className="conv-row"><span>Толық SHA-1 (40 таңба)</span>
            <b className="mono hash-box" style={{ fontSize: 14 }}>
              <span className="hash-prefix">{d.prefix}</span><span className="hash-suffix">{d.suffix}</span>
            </b>
          </p>
          <div className={`verdict ${d.count ? 'verdict-leak' : 'verdict-ok'}`}>
            <div>
              <h3>{d.count ? `Ағып кеткен: ${d.count.toLocaleString('ru-RU')} рет` : '0 совпадений — табылмады'}</h3>
              <p>{d.count ? `Нақты базада бар. Сіз ${d.neighbors.toLocaleString('ru-RU')} көршінің арасындасыз.` : 'Бұл құпиясөз белгілі ағып кетулерде жоқ.'}</p>
            </div>
          </div>
        </div>
      )}

      {state.status === 'success' && state.mode === PREFIX && d && (
        <div className="conv-out">
          <p className="conv-row"><span>Префикс</span><b className="mono">{d.prefix}</b></p>
          <p className="conv-row"><span>Базадан алынған хештер</span><b>{d.total.toLocaleString('ru-RU')} хеш</b></p>
          <p className="muted">API қайтарған, осы префикспен басталатын ең жиі кездесетін 10 суффикс:</p>
          <div className="table-wrap">
            <table className="neighbors">
              <thead><tr><th>Суффикс (35 таңба)</th><th>Кездесу саны</th></tr></thead>
              <tbody>
                {d.top.map((e) => (
                  <tr key={e.suffix}><td>{e.suffix}</td><td>{e.count.toLocaleString('ru-RU')}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {state.status === 'success' && state.mode === FULL_HASH && d && (
        <div className="conv-out">
          <p className="conv-row"><span>Толық хеш</span><b className="mono" style={{ wordBreak: 'break-all' }}>{d.hash}</b></p>
          <div className="stats">
            <div className={`stat ${d.count ? 'stat-danger' : 'stat-safe'}`}>
              <span>API: кездесу саны</span><b>{d.count.toLocaleString('ru-RU')}</b>
            </div>
            <div className="stat"><span>Көршілер (API)</span><b>{d.neighbors.toLocaleString('ru-RU')}</b></div>
            <div className="stat"><span>Сөздік көлемі</span><b>{d.dictSize}</b></div>
          </div>
          {d.attack.found ? (
            <div className="verdict verdict-leak">
              <div>
                <h3>Құпиясөз табылды: {d.attack.found}</h3>
                <p>Сөздіктен сәйкестік табылды. {d.attack.tried} нұсқа тексерілді, {d.attack.ms} мс.</p>
              </div>
            </div>
          ) : (
            <p className="alert alert-safe">
              Сөздікте табылмады. {d.attack.tried} нұсқа тексерілді ({d.attack.ms} мс). Бұл құпиясөз сөздікте жоқ немесе күрделі.
            </p>
          )}
        </div>
      )}

      <div className="conv-dict">
        <div className="conv-dict-head">
          <span>Сөздік: <b>{customName || 'кіріктірілген'}</b> ({words.length} сөз)</span>
          <label className="btn btn-outline conv-upload">
            Өз сөздігіңізді жүктеу (.txt)
            <input type="file" accept=".txt" onChange={handleUpload} hidden />
          </label>
          {customWords && (
            <button type="button" className="btn btn-ghost" onClick={() => { setCustomWords(null); setCustomName(''); }}>
              Кіріктірілгенге қайту
            </button>
          )}
        </div>
        <p className="muted">
          Сөздік шабуылы тек толық хеш енгізгенде жүреді және толығымен браузерде орындалады — желіге ешнәрсе жіберілмейді. Жүктелген файл серверге кетпейді.
        </p>
      </div>
    </Card>
  );
}
