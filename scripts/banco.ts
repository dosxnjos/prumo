/**
 * Manutenção do módulo banco, sempre pela área de transferência:
 *   npm run banco -- chave 1     → copie a chave secreta nova da pessoa 1 e rode
 *   npm run banco -- chave 2     → idem, da pessoa 2
 *   npm run banco -- conta 2     → copie o itemId da conta da pessoa 2 e rode
 *   npm run banco -- copiar endereco|token   → para colar no app instalado
 * A chave nova é testada na Pluggy antes de gravar; a área de transferência é
 * limpa no fim; nada é mostrado na tela.
 */
import {
  Aviso,
  contaPessoal,
  copiar,
  exigir,
  gravarNoCofre,
  lerAreaDeTransferencia,
  lerCofre,
  limparAreaDeTransferencia,
  nomePluggy,
  wrangler,
} from './comum.ts'

/** A chave secreta da Pluggy vale 180 dias a partir de gerada. */
const VALIDADE_DIAS = 180
const BANCO = 'workers/banco/wrangler.jsonc'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function entrar(clientId: string, chave: string): Promise<string> {
  const clientSecret = chave
  const r = await fetch('https://api.pluggy.ai/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId, clientSecret }),
  })
  const j = (await r.json().catch(() => ({}))) as { apiKey?: string }
  if (!r.ok || !j.apiKey) throw new Aviso(`a Pluggy recusou (${r.status}): nada foi gravado`)
  return j.apiKey
}

/** A chave secreta não tem formato fixo (quem confere é a Pluggy); o itemId é um UUID. */
const CHAVE = /^[\w.~+/=-]{20,200}$/

function colado(formato: RegExp): string {
  const v = lerAreaDeTransferencia()
  if (!formato.test(v)) throw new Aviso('a área de transferência não tem o código esperado: copie de novo e rode')
  return v
}

/** Cofre e Worker juntos; a conta é conferida antes, para não gravar só a metade. */
async function gravar(itens: { noCofre: string; noWorker: string; valor: string }[]): Promise<void> {
  const conta = await contaPessoal(lerCofre())
  for (const i of itens) gravarNoCofre(i.noCofre, i.valor)
  const segredos = Object.fromEntries(itens.map((i) => [i.noWorker, i.valor]))
  wrangler(conta, ['secret', 'bulk', '--config', BANCO], JSON.stringify(segredos))
}

try {
  const [acao, alvo, data] = process.argv.slice(2)
  const n = Number(alvo)
  // ida e volta: "30/02" não dá erro no Date, só vira março
  const existe = (d: string) => !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d
  if (data !== undefined && !existe(data)) {
    throw new Aviso('a data do vencimento é no formato AAAA-MM-DD')
  }
  if (acao === 'copiar' && (alvo === 'endereco' || alvo === 'token')) {
    copiar(exigir(lerCofre(), alvo === 'token' ? 'PRUMO_BANCO_TOKEN' : 'PRUMO_BANCO_URL'))
    console.log(`copiado (${alvo}): cole no app`)
  } else if (acao === 'chave' && (n === 1 || n === 2)) {
    const vence = data ?? new Date(Date.now() + VALIDADE_DIAS * 86_400_000).toISOString().slice(0, 10)
    try {
      const nova = colado(CHAVE)
      await entrar(exigir(lerCofre(), nomePluggy(n, 'CLIENT_ID')), nova)
      await gravar([
        { noCofre: nomePluggy(n, 'CLIENT_SECRET'), noWorker: `PESSOA_${n}_CLIENT_SECRET`, valor: nova },
        { noCofre: nomePluggy(n, 'SECRET_VENCE'), noWorker: `PESSOA_${n}_SECRET_VENCE`, valor: vence },
      ])
    } finally {
      // deu certo ou não, a chave não fica parada na área de transferência
      limparAreaDeTransferencia()
    }
    console.log(`ok: chave da pessoa ${n} trocada; vence em ${vence}`)
  } else if (acao === 'conta' && (n === 1 || n === 2)) {
    try {
      const item = colado(UUID)
      const cofre = lerCofre()
      const apiKey = await entrar(exigir(cofre, nomePluggy(n, 'CLIENT_ID')), exigir(cofre, nomePluggy(n, 'CLIENT_SECRET')))
      const r = await fetch(`https://api.pluggy.ai/accounts?itemId=${item}`, { headers: { 'X-API-KEY': apiKey } })
      const j = (await r.json().catch(() => ({}))) as { results?: { type?: string }[] }
      if (!j.results?.some((c) => c.type === 'BANK')) throw new Aviso('essa conexão não traz conta de banco: nada foi gravado')
      await gravar([{ noCofre: nomePluggy(n, 'ITEM_NUBANK'), noWorker: `PESSOA_${n}_ITENS`, valor: item }])
    } finally {
      limparAreaDeTransferencia()
    }
    console.log(`ok: conta da pessoa ${n} ligada`)
  } else {
    throw new Aviso('uso: npm run banco -- chave 1|2 | conta 1|2 | copiar endereco|token')
  }
} catch (e) {
  console.error(e instanceof Aviso ? e.message : e)
  process.exitCode = 1
}
