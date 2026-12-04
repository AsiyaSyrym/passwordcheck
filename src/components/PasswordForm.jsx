import { useState } from 'react';
import Card from './Card.jsx';
import { MAX_PASSWORD_LENGTH } from '../config.js';

/** Енгізуді тексеру: қате болса жіберуге болмайды, ескерту болса — болады */
export function validatePassword(value) {
  if (value.length === 0) return { error: 'Құпия сөзді енгізіңіз', warning: null };
  if ([...value].length > MAX_PASSWORD_LENGTH) {
    return { error: `Ұзындығы ${MAX_PASSWORD_LENGTH} символдан аспауы керек`, warning: null };
  }
  if (value !== value.trim()) {
    return { error: null, warning: 'Басында не соңында бос орын бар — ол да хешке кіреді' };
  }
  return { error: null, warning: null };
}

export default function PasswordForm({ onCheck, busy, hashError, lastChecked }) {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [touched, setTouched] = useState(false);

  const { error, warning } = validatePassword(password);
  const showError = touched && error;

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched(true);
    if (error) return;
    await onCheck(password);
    // Тексерістен кейін құпия сөз өрістен де, жадтан да өшіріледі
    setPassword('');
    setVisible(false);
    setTouched(false);
  }

  return (
    <Card
      id="check"
      icon="shield"
      step="1"
      title="Құпия сөзді тексеру"
      subtitle="Құпия сөз браузерден шықпайды: SHA-1 осы жерде есептеледі"
      explain={{
        what: 'Басқарылатын (controlled) форма. Енгізілген мән React state-те сақталады, ал тексеру батырмасы басылғанда SHA-1 хеші браузердің ішінде crypto.subtle.digest арқылы есептеледі.',
        why: 'Құпия сөз желіге мүлде шықпайды. Тексерістен кейін өріс тазартылады, ал құпия сөздің өзі localStorage-қа да, консольге де жазылмайды.',
        code: 'PasswordForm.jsx → validatePassword(), handleSubmit(); lib/hash.js → sha1Hex()',
      }}
    >
      <form className="pw-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="password" className="sr-only">Құпия сөз</label>
        <div className="pw-row">
          <input
            id="password"
            className={`input pw-input ${showError ? 'is-invalid' : ''}`}
            type={visible ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => password && setTouched(true)}
            placeholder="Құпия сөзді енгізіңіз"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={Boolean(showError)}
            aria-describedby="password-help"
          />
          <button
            type="button"
            className="btn"
            onClick={() => setVisible((v) => !v)}
            aria-pressed={visible}
          >
            {visible ? 'Жасыру' : 'Көрсету'}
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Тексерілуде…' : 'Тексеру'}
          </button>
        </div>

        <div id="password-help" className="field-help" aria-live="polite">
          {showError && <p className="msg msg-error">✗ {error}</p>}
          {!showError && warning && <p className="msg msg-warn">⚠ {warning}</p>}
          {!showError && !warning && password && (
            <p className="msg msg-ok">✓ {[...password].length} символ · жіберуге дайын</p>
          )}
          {!password && !showError && lastChecked && (
            <p className="msg msg-muted">✓ Құпия сөз тексерілді және өрістен өшірілді</p>
          )}
          {hashError && <p className="msg msg-error">✗ {hashError}</p>}
        </div>
      </form>
    </Card>
  );
}
