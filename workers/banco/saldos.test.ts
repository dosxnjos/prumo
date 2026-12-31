// @vitest-environment node
// Tudo aqui é fictício: nada de dado real em teste.
import { describe, expect, it, vi } from 'vitest'
import { atender } from './http.ts'
import { lerPessoas, lerSaldos, type CacheChaves } from './saldos.ts'

/** Configuração inventada de uma pessoa: cada valor é `<campo>-ficticio-<n>`. */
const pessoa = (n: number, extras: Record<string, string> = {}) =>
  Object.fromEntries([
    ...['CLIENT_ID', 'CLIENT_SECRET', 'ITENS'].map((c) => [`PESSOA_${n}_${c}`, `${c.toLowerCase()}-ficticio-${n}`]),
    ...Object.entries(extras).map(([c, v]) => [`PESSOA_${n}_${c}`, v]),
  ]) as Record<string, string>

const ENV = { ...pessoa(1, { SECRET_VENCE: '2027-06-29' }), ...pessoa(2) }

const resposta = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status })

function pluggy(opcoes: { authFalha?: number; status?: string; contas?: unknown[]; consentimento?: string } = {}) {
  return vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const u = new URL(String(url))
    if (u.pathname === '/auth') {
      const { clientId } = JSON.parse(String(init?.body)) as { clientId: string }
      if (clientId === `client_id-ficticio-${opcoes.authFalha}`) return resposta({}, 401)
      return resposta({ apiKey: `chave-de-${clientId}` })
    }
    if (u.pathname.startsWith('/items/')) {
      return resposta({
        status: opcoes.status ?? 'UPDATED',
        lastUpdatedAt: '2026-12-31T03:00:00.000Z',
        consentExpiresAt: opcoes.consentimento ?? '9999-12-31T00:00:00.000Z',
      })
    }
    return resposta({
      results: opcoes.contas ?? [
        { id: 'conta-x', type: 'BANK', currencyCode: 'BRL', marketingName: 'Conta fictícia', balance: 1234.56 },
        { id: 'cartao-x', type: 'CREDIT', currencyCode: 'BRL', name: 'Cartão', balance: 99 },
      ],
    })
  }) as unknown as typeof fetch
}

const deps = (fetchFalso: typeof fetch, cache: CacheChaves = new Map()) => ({
  fetch: fetchFalso,
  cache,
  agora: () => Date.parse('2026-12-31T12:00:00.000Z'),
})

describe('lerSaldos', () => {
  it('normaliza só a conta de banco, em centavos, com a data da leitura do banco', async () => {
    const r = await lerSaldos(ENV, deps(pluggy()))
    expect(r.pessoas[0]).toEqual({
      id: 'p1',
      rotulo: 'Conta 1',
      estado: 'ok',
      contas: [{ id: 'conta-x', nome: 'Conta fictícia', saldoCentavos: 123456, saldoEm: '2026-12-31T03:00:00.000Z' }],
      secretVenceEm: '2027-06-29',
      consentimentoVenceEm: null,
    })
  })

  it('nunca devolve credencial, apiKey nem itemId', async () => {
    const texto = JSON.stringify(await lerSaldos(ENV, deps(pluggy())))
    for (const proibido of ['ficticio', 'chave-de-']) expect(texto).not.toContain(proibido)
  })

  it('a falha de uma pessoa não derruba a outra', async () => {
    const r = await lerSaldos(ENV, deps(pluggy({ authFalha: 1 })))
    expect(r.pessoas.map((p) => [p.estado, p.erro])).toEqual([
      ['erro', 'credencial'],
      ['ok', undefined],
    ])
  })

  it('pessoa sem itemId responde "falta ligar" sem chamar a Pluggy', async () => {
    const f = pluggy()
    const r = await lerSaldos(pessoa(2, { ITENS: '' }), deps(f))
    expect(r.pessoas).toMatchObject([{ id: 'p2', estado: 'falta-ligar', contas: [] }])
    expect(f).not.toHaveBeenCalled()
  })

  it('conexão sem conta ou com login vencido é erro de autorização, nunca saldo zero', async () => {
    for (const opcoes of [{ contas: [] }, { status: 'LOGIN_ERROR' }]) {
      const r = await lerSaldos(ENV, deps(pluggy(opcoes)))
      expect(r.pessoas[0]).toMatchObject({ estado: 'erro', erro: 'autorizacao', contas: [] })
    }
  })

  it('devolve o prazo da autorização quando existe', async () => {
    const r = await lerSaldos(ENV, deps(pluggy({ consentimento: '2027-01-10T00:00:00.000Z' })))
    expect(r.pessoas[0].consentimentoVenceEm).toBe('2027-01-10T00:00:00.000Z')
  })

  it('rede fora vira "indisponivel"', async () => {
    const f = vi.fn(async () => {
      throw new Error('sem rede')
    }) as unknown as typeof fetch
    const r = await lerSaldos(ENV, deps(f))
    expect(r.pessoas[0]).toMatchObject({ estado: 'erro', erro: 'indisponivel' })
  })

  it('reaproveita a apiKey até perto de vencer e refaz depois', async () => {
    const f = pluggy()
    const cache: CacheChaves = new Map()
    const auths = () => vi.mocked(f).mock.calls.filter((c) => String(c[0]).endsWith('/auth')).length
    const em = (hora: string) => ({ fetch: f, cache, agora: () => Date.parse(hora) })
    await lerSaldos(ENV, em('2026-12-31T12:00:00Z'))
    await lerSaldos(ENV, em('2026-12-31T13:00:00Z'))
    expect(auths()).toBe(2)
    await lerSaldos(ENV, em('2026-12-31T13:55:00Z'))
    expect(auths()).toBe(4)
  })

  it('aceita mais de duas pessoas e rótulo configurado', () => {
    const p = lerPessoas({ ...ENV, ...pessoa(3, { ROTULO: 'Reserva' }) })
    expect(p.map((x) => x.rotulo)).toEqual(['Conta 1', 'Conta 2', 'Reserva'])
  })
})

describe('porta do app instalado (Bearer)', () => {
  const valido = 't'.repeat(40)
  const env = { TOKEN_APP: valido, ORIGENS: 'http://tauri.localhost' }
  const ler = vi.fn(async () => ({ geradoEm: 'agora', pessoas: [] }))
  const pedir = (init: RequestInit = {}, caminho = '/saldos', ambiente: Record<string, unknown> = env) =>
    atender(new Request(`https://x.example${caminho}`, init), ambiente, ler)
  const com = (valor: string): RequestInit => ({ headers: { Authorization: `Bearer ${valor}` } })

  it('sem token, token errado ou token não configurado: 401 e nada é lido', async () => {
    ler.mockClear()
    expect((await pedir()).status).toBe(401)
    expect((await pedir(com('errado'))).status).toBe(401)
    expect((await pedir(com(''), '/saldos', {})).status).toBe(401)
    expect((await pedir(com('curto'), '/saldos', { TOKEN_APP: 'curto' })).status).toBe(401)
    expect(ler).not.toHaveBeenCalled()
  })

  it('token certo: 200, sem cache', async () => {
    const r = await pedir(com(valido))
    expect(r.status).toBe(200)
    expect(r.headers.get('Cache-Control')).toBe('no-store')
  })

  it('CORS só para a origem da lista', async () => {
    const ok = await pedir({ method: 'OPTIONS', headers: { Origin: 'http://tauri.localhost' } })
    expect(ok.status).toBe(204)
    expect(ok.headers.get('Access-Control-Allow-Origin')).toBe('http://tauri.localhost')
    const fora = await pedir({ method: 'OPTIONS', headers: { Origin: 'https://outro.example' } })
    expect(fora.headers.get('Access-Control-Allow-Origin')).toBeNull()
  })

  it('não serve mais nada', async () => {
    expect((await pedir({}, '/')).status).toBe(404)
    expect((await pedir({}, '/index.html')).status).toBe(404)
    expect((await pedir({ method: 'POST' })).status).toBe(405)
  })
})
