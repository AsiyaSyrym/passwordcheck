import { useEffect, useState } from 'react';
import { fetchRange, describeError } from '../lib/api.js';

const IDLE = { status: 'idle', data: null, error: null };

/**
 * Префикс бойынша деректерді жүктейтін hook.
 * Күйлер: idle → loading → success | error.
 * requestId — сол құпия сөзді қайта тексергенде сұрауды қайта жіберу үшін.
 */
export function usePwnedCheck(prefix, { padding, offline, requestId }) {
  const [state, setState] = useState(IDLE);

  useEffect(() => {
    if (!prefix) {
      setState(IDLE);
      return undefined;
    }

    // AbortController: жаңа сұрау басталса не компонент жабылса,
    // ескі сұрау тоқтатылады. Ескі жауап жаңа нәтиженің үстіне жазылмайды (race condition).
    const controller = new AbortController();
    setState({ status: 'loading', data: null, error: null });

    fetchRange(prefix, { padding, offline, signal: controller.signal })
      .then((data) => setState({ status: 'success', data, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ status: 'error', data: null, error: describeError(err) });
      });

    // Тазалау функциясы (очистка запроса)
    return () => controller.abort();
  }, [prefix, padding, offline, requestId]);

  return state;
}
