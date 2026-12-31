/**
 * Lê os saldos na Pluggy (`fetch` puro, sem SDK) e devolve o contrato de
 * `src/dominio/banco.ts`. Nunca devolve credencial, `apiKey` nem itemId, e nunca
 * escreve em log: o que sai daqui é só o que o app mostra.
 */
import type { ContaSaldo, MotivoErro, PessoaSaldos, RespostaSaldos } from '../../src/dominio/banco.ts'

const API = 'https://api.pluggy.ai'
/** A apiKey vale 2 h; renova com folga. */
const VALIDADE_CHAVE_MS = 110 * 60 * 1000
const TEMPO_LIMITE_MS = 15_000
const MAX_PESSOAS = 8

export type Ambiente = Record<string, unknown>

export interface ConfigPessoa {
  id: string
  rotulo: string
  clientId: string
  clientSecret: string
  itens: string[]
  secretVenceEm: string | null
}

const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

/** `PESSOA_1_CLIENT_ID`, `PESSOA_1_CLIENT_SECRET`, `PESSOA_1_ITENS` (vírgula), `PESSOA_2_...` */
export function lerPessoas(env: Ambiente): ConfigPessoa[] {
  const pessoas: ConfigPessoa[] = []
  for (let n = 1; n <= MAX_PESSOAS; n++) {
    const campo = (nome: string) => texto(env[`PESSOA_${n}_${nome}`])
    const [clientId, clientSecret] = [campo('CLIENT_ID'), campo('CLIENT_SECRET')]
    if (!clientId && !clientSecret) continue
    pessoas.push({
      id: `p${n}`,
      rotulo: campo('ROTULO') || `Conta ${n}`,
      clientId,
      clientSecret,
      itens: campo('ITENS').split(',').map((i) => i.trim()).filter(Boolean),
      secretVenceEm: campo('SECRET_VENCE') || null,
    })
  }
  return pessoas
}

class FalhaPluggy extends Error {
  readonly motivo: MotivoErro
  constructor(motivo: MotivoErro) {
    super(motivo)
    this.motivo = motivo
  }
}

export type CacheChaves = Map<string, { apiKey: string; ate: number }>

interface Deps {
  fetch: typeof fetch
  agora: () => number
  cache: CacheChaves
}

async function chamar(deps: Deps, caminho: string, init: RequestInit): Promise<Record<string, unknown>> {
  let resposta: Response
  try {
    resposta = await deps.fetch(`${API}${caminho}`, { ...init, signal: AbortSignal.timeout(TEMPO_LIMITE_MS) })
  } catch {
    throw new FalhaPluggy('indisponivel')
  }
  if (resposta.status === 401 || resposta.status === 403) throw new FalhaPluggy('credencial')
  if (resposta.status === 404) throw new FalhaPluggy('autorizacao')
  if (!resposta.ok) throw new FalhaPluggy('indisponivel')
  try {
    return (await resposta.json()) as Record<string, unknown>
  } catch {
    throw new FalhaPluggy('indisponivel')
  }
}

/** O secret entra na chave do cache: secret trocado não reaproveita apiKey antiga. */
const chaveDoCache = (p: ConfigPessoa) => `${p.clientId}:${p.clientSecret}`

async function obterChave(deps: Deps, p: ConfigPessoa): Promise<string> {
  const guardada = deps.cache.get(chaveDoCache(p))
  if (guardada && guardada.ate > deps.agora()) return guardada.apiKey
  const { clientId, clientSecret } = p
  const corpo = await chamar(deps, '/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId, clientSecret }),
  })
  const apiKey = texto(corpo.apiKey)
  if (!apiKey) throw new FalhaPluggy('credencial')
  deps.cache.set(chaveDoCache(p), { apiKey, ate: deps.agora() + VALIDADE_CHAVE_MS })
  return apiKey
}

/** Só conta de banco em real; cartão e investimento são de outra fase. */
async function lerItem(
  deps: Deps,
  apiKey: string,
  itemId: string,
): Promise<{ contas: ContaSaldo[]; consentimento: string | null }> {
  const init = { headers: { 'X-API-KEY': apiKey } }
  const id = encodeURIComponent(itemId)
  const [item, contas] = await Promise.all([
    chamar(deps, `/items/${id}`, init),
    chamar(deps, `/accounts?itemId=${id}`, init),
  ])
  if (item.status === 'LOGIN_ERROR' || item.status === 'WAITING_USER_INPUT') throw new FalhaPluggy('autorizacao')

  const lista = Array.isArray(contas.results) ? (contas.results as Record<string, unknown>[]) : []
  const lidas = lista.flatMap((c): ContaSaldo[] => {
    if (c.type !== 'BANK' || (c.currencyCode ?? 'BRL') !== 'BRL') return []
    if (typeof c.balance !== 'number' || !Number.isFinite(c.balance)) return []
    const saldoEm = texto(item.lastUpdatedAt) || texto(c.updatedAt)
    if (!saldoEm) return []
    return [
      {
        id: texto(c.id),
        nome: texto(c.marketingName) || texto(c.name) || 'Conta',
        saldoCentavos: Math.round(c.balance * 100),
        saldoEm,
      },
    ]
  })
  // vazio não é "saldo zero": é autorização vencida ou conexão sem conta
  if (lidas.length === 0) throw new FalhaPluggy('autorizacao')

  const vence = texto(item.consentExpiresAt)
  return { contas: lidas, consentimento: vence && !vence.startsWith('9999') ? vence : null }
}

async function lerPessoa(deps: Deps, p: ConfigPessoa): Promise<PessoaSaldos> {
  const base = {
    id: p.id,
    rotulo: p.rotulo,
    contas: [] as ContaSaldo[],
    secretVenceEm: p.secretVenceEm,
    consentimentoVenceEm: null as string | null,
  }
  if (!p.clientId || !p.clientSecret || p.itens.length === 0) return { ...base, estado: 'falta-ligar' }
  try {
    const apiKey = await obterChave(deps, p)
    const itens = await Promise.all(p.itens.map((i) => lerItem(deps, apiKey, i)))
    const prazos = itens.map((i) => i.consentimento).filter((v): v is string => v !== null).sort()
    return {
      ...base,
      estado: 'ok',
      contas: itens.flatMap((i) => i.contas),
      consentimentoVenceEm: prazos[0] ?? null,
    }
  } catch (erro) {
    // a falha de uma pessoa nunca derruba a outra
    const motivo = erro instanceof FalhaPluggy ? erro.motivo : 'indisponivel'
    if (motivo === 'credencial') deps.cache.delete(chaveDoCache(p))
    return { ...base, estado: 'erro', erro: motivo }
  }
}

const cacheDoIsolado: CacheChaves = new Map()

export async function lerSaldos(env: Ambiente, deps: Partial<Deps> = {}): Promise<RespostaSaldos> {
  const d: Deps = {
    // sem o bind, o `fetch` do Workers recusa a chamada ("Illegal invocation")
    fetch: deps.fetch ?? fetch.bind(globalThis),
    agora: deps.agora ?? Date.now,
    cache: deps.cache ?? cacheDoIsolado,
  }
  const pessoas = await Promise.all(lerPessoas(env).map((p) => lerPessoa(d, p)))
  return { geradoEm: new Date(d.agora()).toISOString(), pessoas }
}
