// @vitest-environment node
// Chaves geradas na hora e e-mails fictícios.
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { atenderApp, type AmbienteApp } from './http.ts'

const DOMINIO = 'time-ficticio.cloudflareaccess.com'
const AUD = 'aud-ficticio'
const algoritmo = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }

let par: CryptoKeyPair
let outroPar: CryptoKeyPair
let jwk: JsonWebKey & { kid: string }

beforeAll(async () => {
  par = await crypto.subtle.generateKey(algoritmo, true, ['sign', 'verify'])
  outroPar = await crypto.subtle.generateKey(algoritmo, true, ['sign', 'verify'])
  jwk = { ...(await crypto.subtle.exportKey('jwk', par.publicKey)), kid: 'k1' }
})

const b64 = (dado: string | ArrayBuffer) =>
  Buffer.from(typeof dado === 'string' ? dado : new Uint8Array(dado)).toString('base64url')

async function token(corpo: Record<string, unknown> = {}, chave = par.privateKey, cabecalho: Record<string, unknown> = {}) {
  const inicio = `${b64(JSON.stringify({ alg: 'RS256', kid: 'k1', ...cabecalho }))}.${b64(
    JSON.stringify({
      iss: `https://${DOMINIO}`,
      aud: [AUD],
      email: 'um@exemplo.test',
      exp: Math.floor(Date.now() / 1000) + 600,
      ...corpo,
    }),
  )}`
  const assinatura = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', chave, new TextEncoder().encode(inicio))
  return `${inicio}.${b64(assinatura)}`
}

const ler = vi.fn(async () => ({ geradoEm: 'agora', pessoas: [] }))
const assets = vi.fn(async () => new Response('<html>app</html>'))
const env = (): AmbienteApp => ({
  ASSETS: { fetch: assets },
  BANCO: { ler },
  ACCESS_TEAM_DOMAIN: DOMINIO,
  ACCESS_AUD: AUD,
  ACCESS_EMAILS: 'um@exemplo.test,Dois@Exemplo.test',
})

const pedir = (caminho: string, jwt?: string, ambiente = env()) =>
  atenderApp(
    new Request(`https://prumo.example${caminho}`, { headers: jwt ? { 'Cf-Access-Jwt-Assertion': jwt } : {} }),
    ambiente,
    async () => [jwk],
  )

describe('app hospedado', () => {
  it('login válido de um dos e-mails entrega o app e os saldos', async () => {
    expect((await pedir('/', await token())).status).toBe(200)
    expect((await pedir('/api/saldos', await token({ email: 'dois@exemplo.test' }))).status).toBe(200)
  })

  it('sem login válido, nem página nem saldo, e nada é lido', async () => {
    ler.mockClear()
    assets.mockClear()
    const falsos: (string | undefined)[] = [
      undefined,
      'qualquer-coisa',
      'a.b.c',
      await token({}, outroPar.privateKey),
      await token({ aud: ['outra-aplicacao'] }),
      await token({ iss: 'https://outro.cloudflareaccess.com' }),
      await token({ exp: Math.floor(Date.now() / 1000) - 600 }),
      await token({ email: 'terceiro@exemplo.test' }),
      await token({}, par.privateKey, { alg: 'none' }),
      `${(await token()).split('.').slice(0, 2).join('.')}.`,
    ]
    for (const falso of falsos) {
      for (const caminho of ['/', '/api/saldos', '/assets/index.js', '/manifest.webmanifest']) {
        expect((await pedir(caminho, falso)).status, `${caminho} ${falso?.slice(0, 12)}`).toBe(403)
      }
    }
    expect(ler).not.toHaveBeenCalled()
    expect(assets).not.toHaveBeenCalled()
  })

  it('configuração faltando fecha a porta', async () => {
    for (const falta of ['ACCESS_TEAM_DOMAIN', 'ACCESS_AUD', 'ACCESS_EMAILS'] as const) {
      expect((await pedir('/', await token(), { ...env(), [falta]: undefined })).status).toBe(403)
    }
  })
})
