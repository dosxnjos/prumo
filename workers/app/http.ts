/**
 * App hospedado: arquivos do app e `/api/saldos` na mesma origem, atrás do
 * Cloudflare Access. O Access barra na borda; este código confere de novo, para
 * um endereço que escape da política não entregar nada.
 */
import type { RespostaSaldos } from '../../src/dominio/banco.ts'
import { json } from '../banco/http.ts'
import { emailAutorizado, type BuscarChaves } from './acesso.ts'

export interface AmbienteApp {
  ASSETS: { fetch: (r: Request) => Promise<Response> }
  BANCO: { ler: () => Promise<RespostaSaldos> }
  ACCESS_TEAM_DOMAIN?: string
  ACCESS_AUD?: string
  ACCESS_EMAILS?: string
}

export async function atenderApp(requisicao: Request, env: AmbienteApp, buscar?: BuscarChaves): Promise<Response> {
  const email = await emailAutorizado(
    requisicao.headers.get('Cf-Access-Jwt-Assertion'),
    {
      dominioDoTime: env.ACCESS_TEAM_DOMAIN ?? '',
      aud: env.ACCESS_AUD ?? '',
      // os mesmos separadores que `scripts/access.ts` aceita ao montar a política
      emails: (env.ACCESS_EMAILS ?? '').split(/[,;\s]+/),
    },
    buscar,
  )
  if (!email) return json({ erro: 'sem-login' }, 403)

  const { pathname } = new URL(requisicao.url)
  if (pathname.startsWith('/api/')) {
    if (pathname !== '/api/saldos') return json({ erro: 'nao-encontrado' }, 404)
    if (requisicao.method !== 'GET') return json({ erro: 'metodo' }, 405)
    return json(await env.BANCO.ler(), 200)
  }
  return env.ASSETS.fetch(requisicao)
}
