// Режимы работы в одном интерфейсе. «Авто» сам определяет тип ввода.
export const MODES = [
  { value: 'auto', label: 'Авто', hint: 'сам определит: пароль, префикс или хеш' },
  { value: 'password', label: 'Пароль', hint: 'введите пароль — хеш посчитается сам' },
  { value: 'hash', label: 'Хеш / префикс', hint: 'полный хеш или первые 5 символов' },
  { value: 'decode', label: 'Расшифровка', hint: 'словарная атака: словарь + свой файл' },
]

// Переключатель режима. Контролируемый: значение приходит через prop value,
// изменение сообщается наверх через onChange.
export default function ModeSwitch({ value, onChange, disabled }) {
  const current = MODES.find((mode) => mode.value === value)
  return (
    <fieldset className="switch" disabled={disabled}>
      <legend className="switch__legend">Режим</legend>
      {MODES.map((mode) => (
        <label
          key={mode.value}
          className={mode.value === value ? 'switch__option is-active' : 'switch__option'}
        >
          <input
            type="radio"
            name="mode"
            value={mode.value}
            checked={mode.value === value}
            onChange={(e) => onChange(e.target.value)}
          />
          {mode.label}
        </label>
      ))}
      <p className="switch__hint">{current?.hint}</p>
    </fieldset>
  )
}
