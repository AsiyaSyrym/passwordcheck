import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { API_ORIGIN } from './src/config.js';

// Content-Security-Policy тек production жинағына қосылады.
// Dev-серверде Vite inline-скрипт қолданады, сондықтан CSP оны бұғаттап қалар еді.
const csp = [
  "default-src 'self'",
  `connect-src 'self' ${API_ORIGIN}`,
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

function cspPlugin() {
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<!-- CSP -->',
        `<meta http-equiv="Content-Security-Policy" content="${csp}" />`
      );
    },
  };
}

export default defineConfig({
  // GitHub Pages үшін: репозиторий атын жазыңыз (мысалы, '/passguard-x/')
  base: '/passwordcheck/',
  plugins: [react(), cspPlugin()],
  test: {
    environment: 'node',
  },
});
