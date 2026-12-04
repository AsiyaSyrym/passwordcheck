import { useEffect, useMemo, useState } from 'react';
import Card from './Card.jsx';
import { isValidPrefix } from '../lib/hash.js';

function mask(word) {
  if (word.length <= 2) return '•'.repeat(word.length);
  return word[0] + '•'.repeat(word.length - 2) + word[word.length - 1];
}

export default function DictionaryAttack({ dictionary, prefix, hash }) {
  const [value, setValue] = useState('5BAA6');
  const [touched, setTouched] = useState(false);
  const [reveal, setReveal] = useState(false);

  // Жаңа тексеруден кейін өрісті пайдаланушының префиксімен толтырамыз
  useEffect(() => {
    if (prefix) {
      setValue(prefix);
      setReveal(false);
    }
  }, [prefix]);

  const normalized = value.trim().toUpperCase();
  const valid = isValidPrefix(normalized);

  // Сөздіктегі неше сөздің префиксі сөздік ішінде бірегей?
  const uniqueness = useMemo(() => {
    if (dictionary.status !== 'success') return null;
    const counts = new Map();
    dictionary.items.forEach(({ hash: h }) => {
      const p = h.slice(0, 5);
      counts.set(p, (counts.get(p) ?? 0) + 1);
    });
    const unique = dictionary.items.filter(({ hash: h }) => counts.get(h.slice(0, 5)) === 1).length;
    return { unique, total: dictionary.items.length };
  }, [dictionary]);

  const candidates = valid && dictionary.status === 'success'
    ? dictionary.items.filter((item) => item.hash.startsWith(normalized))
    : [];

  return (
    <Card
      id="dictionary"
      icon="target"
      title="k-anonymity-нің әлсіз жері: сөздік шабуылы"
      subtitle="Шабуылдаушы префиксті көрді. Оның сөздігі не айтады?"
      explain={{
        what: 'Шабуылдаушының 1000 танымал құпия сөзден тұратын сөздігі бар деп есептейміз. Ол әр сөздің SHA-1 хешін алдын ала есептеп қояды. Сұраудағы префиксті көргенде, ол сөздіктен осы префикспен басталатын сөздерді іздейді.',
        why: 'Нақты базада бір префикске жүздеген хеш келеді, бірақ шабуылдаушының сөздігінде әдетте біреу ғана болады. Демек әлсіз құпия сөзді префикстің өзі әшкерелейді. k-anonymity тек сирек, күшті құпия сөздерді қорғайды. Сондықтан бұл сайтта күш бағалағышы бар.',
        code: 'hooks/useDictionary.js → сөздікті жүктеу және хештеу; DictionaryAttack.jsx → items.filter(i => i.hash.startsWith(prefix))',
      }}
    >
      {dictionary.status === 'loading' && <p className="msg msg-muted">Сөздік жүктеліп, хештелуде…</p>}
      {dictionary.status === 'error' && <p className="msg msg-error">✗ {dictionary.error}</p>}

      {dictionary.status === 'success' && (
        <>
          {uniqueness && (
            <p className="big-fact">
              Сөздіктегі {uniqueness.total} сөздің <b>{uniqueness.unique}</b> сөзі (
              {((uniqueness.unique / uniqueness.total) * 100).toFixed(1).replace('.', ',')}%) тек 5 таңбалы префикс бойынша бірегей анықталады.
            </p>
          )}

          <form className="pw-row" onSubmit={(e) => { e.preventDefault(); setTouched(true); }} noValidate>
            <label htmlFor="attack-prefix" className="sr-only">Ұсталған префикс</label>
            <input
              id="attack-prefix"
              className={`input mono ${touched && !valid ? 'is-invalid' : ''}`}
              value={value}
              maxLength={5}
              onChange={(e) => { setValue(e.target.value); setTouched(true); }}
              placeholder="5BAA6"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={touched && !valid}
              aria-describedby="attack-help"
            />
            <button type="submit" className="btn">Іздеу</button>
          </form>
          <div id="attack-help">
            {touched && !valid && <p className="msg msg-error">✗ Префикс 5 hex таңбадан тұруы керек (0–9, A–F)</p>}
          </div>

          {valid && (
            candidates.length === 0 ? (
              <p className="alert alert-safe">
                ✓ Сөздікте «{normalized}» префиксі бар сөз жоқ. Шабуылдаушы бұл сұраудан ештеңе біле алмайды.
              </p>
            ) : (
              <>
                <p className="alert alert-danger">
                  ⚠ Сөздікте «{normalized}» префиксімен {candidates.length} сөз табылды. Шабуылдаушы құпия сөз солардың бірі деп болжайды.
                </p>
                <ul className="candidates">
                  {candidates.map((c) => {
                    const mine = hash && c.hash === hash;
                    return (
                      <li key={c.hash} className={mine ? 'is-mine' : ''}>
                        <span className="mono">{mine && !reveal ? mask(c.word) : c.word}</span>
                        <span className="mono muted">{c.hash.slice(0, 5)}…{c.hash.slice(-6)}</span>
                        {mine && <span className="tag">сіздің құпия сөзіңіз</span>}
                      </li>
                    );
                  })}
                </ul>
                {candidates.some((c) => c.hash === hash) && (
                  <button type="button" className="btn btn-ghost" onClick={() => setReveal((r) => !r)}>
                    {reveal ? 'Жасыру' : 'Толық көрсету'}
                  </button>
                )}
              </>
            )
          )}
        </>
      )}
    </Card>
  );
}
