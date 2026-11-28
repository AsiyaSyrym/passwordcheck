import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base — имя репозитория на GitHub. Сайт на GitHub Pages открывается по адресу
// https://<логин>.github.io/passwordcheck/, поэтому все пути к файлам
// должны начинаться с /passwordcheck/. Если репозиторий называется
// иначе — поменяйте строку ниже.
export default defineConfig({
  plugins: [react()],
  base: '/passwordcheck/',
})

