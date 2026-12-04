import Icon from './Icon.jsx';

const LINKS = [
  { href: '#top', icon: 'home', label: 'Басты бет' },
  { href: '#converter', icon: 'key', label: 'Әмбебап тексеру' },
  { href: '#check', icon: 'shield', label: 'Құпиясөзді тексеру' },
  { href: '#strength', icon: 'activity', label: 'Күш талдауы' },
  { href: '#privacy', icon: 'eye', label: 'Privacy Monitor' },
  { href: '#generator', icon: 'key', label: 'Құпиясөз генераторы' },
  { href: '#history', icon: 'clock', label: 'Соңғы тексерулер' },
  { href: '#slider', icon: 'chart', label: 'Статистика (16^k)' },
  { href: '#dictionary', icon: 'target', label: 'Шабуыл симуляторы' },
  { href: '#threats', icon: 'file', label: 'Қауіпсіздік есебі' },
  { href: '#glossary', icon: 'book', label: 'Терминдер' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <nav aria-label="Бөлімдер">
        <ul>
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href}>
                <Icon name={link.icon} />
                <span>{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <blockquote className="sidebar-quote">
        <p>«Қауіпсіздік — бұл тек технология емес, бұл — саналы таңдау.»</p>
        <footer>— PASSGUARD X</footer>
      </blockquote>
    </aside>
  );
}
