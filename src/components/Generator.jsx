import { useState } from 'react';
import Card from './Card.jsx';
import { generatePassword } from '../lib/generator.js';
import { analyzeStrength } from '../lib/strength.js';

const GROUP_LABELS = [
  { id: 'lower', label: 'a–z' },
  { id: 'upper', label: 'A–Z' },
  { id: 'digits', label: '0–9' },
  { id: 'symbols', label: '!@#' },
];

export default function Generator({ onCheck, busy }) {
  const [length, setLength] = useState(20);
  const [groups, setGroups] = useState(['lower', 'upper', 'digits', 'symbols']);
  const [value, setValue] = useState('');
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const analysis = value ? analyzeStrength(value) : null;

  function toggleGroup(id) {
    setGroups((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));
    setError(null);
  }

  function handleGenerate(event) {
    event.preventDefault();
    if (groups.length === 0) {
      setError('Кемінде бір символ тобын таңдаңыз');
      return;
    }
    try {
      setValue(generatePassword(length, groups));
      setError(null);
      setCopied(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setError('Көшіру мүмкін болмады. Мәтінді қолмен белгілеңіз.');
    }
  }

  return (
    <Card
      id="generator"
      icon="key"
      title="Қауіпсіз генератор"
      subtitle="Жасалған құпия сөзді бірден ағып кету базасы бойынша тексеруге болады"
      explain={{
        what: 'Кездейсоқ символдар crypto.getRandomValues() арқылы алынады. Бұл операциялық жүйенің криптографиялық кездейсоқтық көзі.',
        why: 'Math.random() болжауға болатын псевдокездейсоқ генератор, сондықтан құпия сөз үшін қолданылмайды. Сонымен қатар rejection sampling қолданылады: «сан % символ_саны» кейбір символдарды жиірек түсіреді (modulo bias), біз ондай мәндерді лақтырып тастаймыз.',
        code: 'lib/generator.js → randomInt(max), generatePassword(length, groups)',
      }}
    >
      <form onSubmit={handleGenerate} className="gen-form" noValidate>
        <div className="gen-controls">
          <label htmlFor="gen-length" className="gen-length">
            Ұзындығы: <b>{length}</b>
            <input
              id="gen-length"
              type="range"
              min="12"
              max="32"
              step="1"
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
            />
          </label>
          <fieldset className="gen-groups">
            <legend className="sr-only">Символ топтары</legend>
            {GROUP_LABELS.map((g) => (
              <label key={g.id} className={`chip ${groups.includes(g.id) ? 'is-on' : ''}`}>
                <input type="checkbox" checked={groups.includes(g.id)} onChange={() => toggleGroup(g.id)} />
                {g.label}
              </label>
            ))}
          </fieldset>
        </div>

        <div className="gen-row">
          <output className="gen-output mono" aria-live="polite">{value || 'Батырманы басыңыз →'}</output>
          <button type="submit" className="btn btn-primary">Жасау</button>
        </div>
      </form>

      {error && <p className="msg msg-error">✗ {error}</p>}

      {value && analysis && (
        <>
          <div className="bar" aria-hidden="true">
            <i style={{ width: `${analysis.baseScore}%` }} />
          </div>
          <p className="msg msg-ok">
            ✓ {analysis.length} символ · {analysis.bits.toFixed(0)} бит · {analysis.baseScore}/100
          </p>
          <div className="row-gap">
            <button type="button" className="btn" onClick={handleCopy}>{copied ? 'Көшірілді ✓' : 'Көшіру'}</button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => onCheck(value)}>
              Ағып кету базасында тексеру
            </button>
          </div>
        </>
      )}
    </Card>
  );
}
