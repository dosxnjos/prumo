import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => ({
  plugins: [
    react(),
    // só no app hospedado (`npm run build:web`): atalho na tela de início. O
    // manifesto está atrás do login, então precisa ir com o cookie.
    mode === 'web' && {
      name: 'prumo-tela-de-inicio',
      transformIndexHtml: () => [
        { tag: 'link', attrs: { rel: 'manifest', href: '/manifest.webmanifest', crossorigin: 'use-credentials' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/icones/icone-180.png' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#3d5a66' } },
      ],
    },
  ],
  // caminhos relativos no build do app desktop (Pake): os arquivos ficam embutidos
  // e são servidos em `http://tauri.localhost`; assim o mesmo dist/ também abre de
  // uma subpasta.
  base: command === 'build' && mode !== 'web' ? './' : '/',
  // o app hospedado nasce com o módulo banco ligado: os saldos vêm da mesma origem
  define: mode === 'web' ? { 'import.meta.env.VITE_BANCO_MESMA_ORIGEM': '"1"' } : {},
}))
