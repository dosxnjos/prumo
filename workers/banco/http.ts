/**
 * Porta de fora do Worker `prumo-banco`, usada só pelo app instalado (.msi):
 * `GET /saldos` com Bearer longo. Não serve arquivo nenhum e não conhece o login
 * do app hospedado.
 */
import { lerSaldos, type Ambiente } from './saldos.ts'

/** Token curto ou ausente = porta fechada, nunca porta aberta. */
const TAMANHO_MINIMO_TOKEN = 32

export async function iguaisEmTempoConstante(a: string, b: string): Promise<boolean> {
  const codificador = new TextEncoder()
  const [x, y] = await Promise.all(
    [a, b].map(async (v) => new Uint8Array(await crypto.subtle.digest('SHA-256', codificador.encode(v)))),
  )
  let diferenca = 0
  for (let i = 0; i < x.length; i++) diferenca |= x[i] ^ y[i]
  return diferenca === 0
}

export function json(corpo: unknown, status: number, extras: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extras,
    },
  })
}

function cabecalhosCors(origem: string | null, env: Ambiente): Record<string, string> {
  const permitidas = String(env.ORIGENS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
  if (!origem || !permitidas.includes(origem)) return { Vary: 'Origin' }
  return {
    Vary: 'Origin',
    'Access-Control-Allow-Origin': origem,
    'Access-Control-Allow-Methods': 'GET',
    'Access-Control-Allow-Headers': 'Authorization',
    'Access-Control-Max-Age': '86400',
  }
}

export async function atender(
  requisicao: Request,
  env: Ambiente,
  ler: typeof lerSaldos = lerSaldos,
): Promise<Response> {
  const cors = cabecalhosCors(requisicao.headers.get('Origin'), env)
  if (new URL(requisicao.url).pathname !== '/saldos') return json({ erro: 'nao-encontrado' }, 404, cors)
  if (requisicao.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (requisicao.method !== 'GET') return json({ erro: 'metodo' }, 405, cors)

  const esperado = String(env.TOKEN_APP ?? '')
  const enviado = /^Bearer (.+)$/.exec(requisicao.headers.get('Authorization') ?? '')?.[1] ?? ''
  const confere = await iguaisEmTempoConstante(enviado, esperado)
  if (esperado.length < TAMANHO_MINIMO_TOKEN || !confere) return json({ erro: 'nao-autorizado' }, 401, cors)

  return json(await ler(env), 200, cors)
}
