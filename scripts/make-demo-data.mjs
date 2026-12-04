// Демо деректерді жасайтын скрипт: node scripts/make-demo-data.mjs
// 1) public/common-passwords.txt — шабуылдаушы сөздігі (~1000 танымал құпия сөз)
// 2) public/demo-hashes.txt — API қолжетімсіз болғанда қолданылатын тестілік база.
// ЕСКЕРТУ: демо базадағы кездесу сандары шартты, нақты статистика емес.
import { createHash, randomBytes } from 'node:crypto';
import { writeFileSync, mkdirSync } from 'node:fs';

const base = `password 123456 123456789 12345678 12345 qwerty abc123 111111 1234567 iloveyou
admin welcome monkey dragon letmein football baseball sunshine master shadow
princess qwerty123 1234 000000 123123 654321 superman trustno1 michael jordan
hello freedom whatever starwars batman charlie donald password1 qazwsx zaq12wsx
1q2w3e4r 1qaz2wsx asdfgh zxcvbnm qwertyuiop asdfghjkl 987654321 666666 777777 888888
121212 112233 159753 147258 789456 secret summer winter spring autumn
flower cookie chocolate cheese pepper ginger orange banana apple mango
lovely loveme lover angel angels baby babygirl family friends forever
computer internet google samsung iphone android windows linux hacker matrix
killer ninja pokemon naruto soccer hockey tennis boxing champion winner
diamond silver golden money dollar lucky happy smile sweet honey
kitten tiger lion eagle falcon wolf bear rabbit horse dolphin
mustang ferrari porsche harley yamaha mercedes toyota honda nissan bmw
london paris berlin moscow almaty astana atyrau tokyo dubai newyork
qwer1234 asdf1234 zxcv1234 pass1234 test test123 testing guest user user123
root toor default changeme access login passw0rd p@ssw0rd p@ssword administrator
student school teacher college university office manager service support system
abcdef abcd1234 a1b2c3 aaaaaa qqqqqq zzzzzz 11111111 12341234 696969 101010
jessica ashley amanda daniel thomas robert william joshua andrew nicole
maria anna alex alexander max maxim aidar aruzhan asel aigerim dana
kazakhstan qazaqstan almaty2024 nomad steppe sunkar baiterek kazakh qazaq aqtobe`
  .split(/\s+/)
  .filter(Boolean);

const unique = [...new Set(base)];
const words = [];
for (const w of unique) {
  words.push(w);
}
const suffixes = ['1', '123', '!', '2024', '2025', '01', '12', '007'];
const variants = [];
for (const w of unique) {
  for (const s of suffixes) variants.push(w + s);
  variants.push(w[0].toUpperCase() + w.slice(1));
}
for (const v of variants) {
  if (words.length >= 1000) break;
  if (!words.includes(v)) words.push(v);
}

mkdirSync('public', { recursive: true });
writeFileSync('public/common-passwords.txt', words.join('\n') + '\n');

const sha1 = (s) => createHash('sha1').update(s).digest('hex').toUpperCase();
const lines = new Map();

words.forEach((w, rank) => {
  const h = sha1(w);
  // Танымалдық рейтингіне байланысты шартты сан
  const count = Math.max(1, Math.round(10_000_000 / (rank + 1) ** 0.9));
  lines.set(h, count);
  // Әр префиксте шамамен 20 «көрші» болсын
  const prefix = h.slice(0, 5);
  for (let i = 0; i < 20; i += 1) {
    const neighbor = prefix + randomBytes(20).toString('hex').toUpperCase().slice(5);
    if (!lines.has(neighbor)) lines.set(neighbor, 1 + (randomBytes(2).readUInt16BE() % 3000));
  }
});

const out = [...lines.entries()]
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([h, c]) => `${h}:${c}`)
  .join('\n');
writeFileSync('public/demo-hashes.txt', out + '\n');

console.log(`Сөздік: ${words.length} сөз; демо база: ${lines.size} жол`);
