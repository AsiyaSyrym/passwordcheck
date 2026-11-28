import { useRef, useState } from 'react'
import { normalizeHash, parseCandidates, validateFullHash } from '../utils/validate.js'
import { COMMON_PASSWORDS } from '../utils/dictionary.js'

// Форма «Расшифровка» со словарной атакой (Dictionary Attack).
// SHA-1 обратно не вычисляется, поэтому подбираем пароль перебором:
//  - встроенный словарь распространённых паролей;
//  - свои варианты (textarea);
//  - загруженный файл-словарь (.txt, по одному паролю на строку).
// Каждый кандидат хешируется и сравнивается с введённым хешем.
// Props: onDecode(hash, candidates), busy.
export default function DecodeForm({ onDecode, busy }) {
  const [hash, setHash] = useState('')
  const [candidates, setCandidates] = useState('')
  const [useBuiltin, setUseBuiltin] = useState(true)
  const [fileWords, setFileWords] = useState([]) // пароли из загруженного файла
  const [fileName, setFileName] = useState('')
  const [touched, setTouched] = useState(false)
  const fileInput = useRef(null)

  const hashError = validateFullHash(hash)

  // Собираем общий список: встроенный словарь + файл + свои варианты, без повторов.
  const own = parseCandidates(candidates)
  const list = [...new Set([...(useBuiltin ? COMMON_PASSWORDS : []), ...fileWords, ...own])]
  const listError = list.length === 0 ? 'Выберите словарь или введите хотя бы один пароль' : ''

  function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setFileWords(parseCandidates(String(reader.result)))
      setFileName(file.name)
    }
    reader.readAsText(file) // читаем локально, файл никуда не отправляется
  }

  function clearFile() {
    setFileWords([])
    setFileName('')
    if (fileInput.current) fileInput.current.value = ''
  }

  function handleSubmit(e) {
    e.preventDefault()
    setTouched(true)
    if (hashError || listError) return
    onDecode(normalizeHash(hash), list)
    setCandidates('') // свои варианты не держим в форме после проверки
    setTouched(false)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="form__label" htmlFor="decode-hash">
        SHA-1 хеш (40 символов)
      </label>
      <input
        id="decode-hash"
        className={touched && hashError ? 'input input--invalid' : 'input'}
        value={hash}
        onChange={(e) => setHash(e.target.value)}
        autoComplete="off"
        spellCheck={false}
        placeholder="5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8"
      />
      {touched && hashError && <p className="form__error">{hashError}</p>}

      <label className="checkbox checkbox--block">
        <input
          type="checkbox"
          checked={useBuiltin}
          onChange={(e) => setUseBuiltin(e.target.checked)}
        />
        Встроенный словарь распространённых паролей ({COMMON_PASSWORDS.length})
      </label>

      <div className="form__file">
        <button type="button" className="button button--ghost" onClick={() => fileInput.current?.click()}>
          Загрузить свой словарь (.txt)
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".txt,text/plain"
          onChange={handleFile}
          hidden
        />
        {fileName && (
          <span className="form__file-name">
            {fileName}: {fileWords.length} паролей{' '}
            <button type="button" className="link-button" onClick={clearFile}>
              убрать
            </button>
          </span>
        )}
      </div>

      <label className="form__label form__label--gap" htmlFor="decode-list">
        Свои варианты — по одному на строку (необязательно)
      </label>
      <textarea
        id="decode-list"
        className="input textarea"
        value={candidates}
        onChange={(e) => setCandidates(e.target.value)}
        rows={3}
        autoComplete="off"
        spellCheck={false}
        placeholder={'ayagoz123*\nmypass2024'}
      />

      <div className="form__meta">
        <span>в словаре: {list.length}</span>
        <button className="button" type="submit" disabled={busy}>
          {busy ? 'Проверяем…' : 'Запустить атаку'}
        </button>
      </div>

      {touched && listError ? (
        <p className="form__error">{listError}</p>
      ) : (
        <p className="form__hint">
          Словарная атака: каждый пароль из словаря хешируется и сравнивается с введённым хешем.
          Всё локально, в сеть ничего не уходит.
        </p>
      )}
    </form>
  )
}
