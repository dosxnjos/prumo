/**
 * Põe o app hospedado atrás do Cloudflare Access: código por e-mail, só os
 * endereços de `PRUMO_ACESSO_EMAILS`. Precisa, uma vez, de um token temporário em
 * `PRUMO_CF_ACCESS_TEMP` (Access: Apps and Policies Edit e Access: Organizations,
 * Identity Providers, and Groups Edit). Rodar de novo só corrige o que divergiu.
 *   node scripts/access.ts            → cria ou corrige e confere
 */
import { Aviso, contaPessoal, exigir, gravarNoCofre, lerCofre } from './comum.ts'

const NOME = 'prumo'
const SESSAO = '168h'

interface Idp {
  id: string
  type: string
}
interface Politica {
  id: string
  decision: string
  include: { email?: { email: string } }[]
  require?: unknown[]
  exclude?: unknown[]
}
interface App {
  id: string
  aud: string
  name: string
  domain: string
  policies?: Politica[]
}

try {
  const cofre = lerCofre()
  const conta = await contaPessoal(cofre)
  const temporario = exigir(cofre, 'PRUMO_CF_ACCESS_TEMP')
  const emails = exigir(cofre, 'PRUMO_ACESSO_EMAILS')
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  if (new Set(emails).size !== 2 || emails.some((e) => !e.includes('@'))) {
    throw new Aviso('PRUMO_ACESSO_EMAILS precisa ter exatamente dois e-mails')
  }
  const dominio = `prumo.${conta.subdominio}.workers.dev`
  const api = <T>(caminho: string, metodo = 'GET', corpo?: unknown) =>
    conta.api<T>(caminho, { method: metodo, body: corpo ? JSON.stringify(corpo) : undefined }, temporario)

  const idps = await api<Idp[]>('/access/identity_providers')
  const otp =
    idps.find((i) => i.type === 'onetimepin') ??
    (await api<Idp>('/access/identity_providers', 'POST', { name: 'Código por e-mail', type: 'onetimepin', config: {} }))

  const corpo = {
    name: NOME,
    type: 'self_hosted',
    domain: dominio,
    destinations: [{ type: 'public', uri: dominio }],
    session_duration: SESSAO,
    allowed_idps: [otp.id],
    auto_redirect_to_identity: true,
    policies: [
      { name: 'so as duas pessoas', decision: 'allow', precedence: 1, include: emails.map((email) => ({ email: { email } })) },
    ],
  }
  const atual = (await api<App[]>('/access/apps')).find((a) => a.domain === dominio || a.name === NOME)
  const app = atual
    ? await api<App>(`/access/apps/${atual.id}`, 'PUT', corpo)
    : await api<App>('/access/apps', 'POST', corpo)

  // conferência pelo que a Cloudflare guardou, não pelo que foi mandado
  const politicas = await api<Politica[]>(`/access/apps/${app.id}/policies`)
  const listados = politicas.flatMap((p) => p.include.map((i) => i.email?.email?.toLowerCase() ?? '(outra regra)'))
  const soDois =
    politicas.length === 1 &&
    politicas[0].decision === 'allow' &&
    listados.length === 2 &&
    emails.every((e) => listados.includes(e))
  if (!soDois) throw new Aviso(`a política não está como devia: ${politicas.length} política(s), ${listados.length} regra(s)`)

  const organizacao = await api<{ auth_domain: string }>('/access/organizations')
  gravarNoCofre('PRUMO_ACCESS_AUD', app.aud)
  gravarNoCofre('PRUMO_ACCESS_TEAM_DOMAIN', organizacao.auth_domain)
  console.log(`ok: ${dominio} só para os dois e-mails, código por e-mail, sessão de ${SESSAO}`)
} catch (e) {
  console.error(e instanceof Aviso ? e.message : e)
  process.exitCode = 1
}
