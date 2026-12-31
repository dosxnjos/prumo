import { ehRespostaSaldos, type RespostaSaldos } from '../dominio/banco'
import type { ConfigBanco } from './banco-config'

const TEMPO_LIMITE_MS = 20_000

/** Mensagem já em linguagem de tela. */
export class ErroBanco extends Error {}

/** O token só sai do aparelho por conexão cifrada (ou para a própria máquina, em teste). */
export function normalizarUrl(texto: string): string {
  let url: URL
  try {
    url = new URL(texto.trim())
  } catch {
    throw new ErroBanco('endereço inválido: cole o endereço inteiro, começando por https://')
  }
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
    throw new ErroBanco('o endereço precisa começar por https://')
  }
  return url.origin + url.pathname.replace(/\/(saldos)?\/*$/, '')
}

export async function buscarSaldos(config: ConfigBanco, fetchUsado: typeof fetch = fetch): Promise<RespostaSaldos> {
  const hospedado = config.url === ''
  const endereco = hospedado ? '/api/saldos' : `${normalizarUrl(config.url)}/saldos`
  let resposta: Response
  try {
    resposta = await fetchUsado(endereco, {
      headers: hospedado ? {} : { Authorization: `Bearer ${config.token}` },
      // login vencido no hospedado vira redirecionamento para outra origem
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    })
  } catch {
    throw new ErroBanco('sem conexão com o servidor de saldos')
  }
  const semLogin = resposta.type === 'opaqueredirect' || resposta.status === 401 || resposta.status === 403
  if (semLogin) {
    throw new ErroBanco(hospedado ? 'o login venceu: recarregue a página' : 'token recusado: confira em "módulo banco"')
  }
  if (!resposta.ok) throw new ErroBanco(`o servidor de saldos respondeu ${resposta.status}`)
  const corpo: unknown = await resposta.json().catch(() => null)
  if (!ehRespostaSaldos(corpo)) throw new ErroBanco('resposta inesperada: confira o endereço')
  return corpo
}
