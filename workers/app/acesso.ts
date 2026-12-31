/**
 * Confere o JWT que o Cloudflare Access põe em toda requisição já logada:
 * assinatura RS256 contra as chaves do time, `aud` da aplicação, emissor, prazo e
 * e-mail da lista. A presença do cabeçalho não vale nada. Config faltando = nega.
 */

export interface ConfigAcesso {
  /** ex.: `meu-time.cloudflareaccess.com` */
  dominioDoTime: string
  aud: string
  emails: string[]
}

interface ChaveJwk extends JsonWebKey {
  kid?: string
}

/** `renovar`: a chave do token não está no conjunto guardado (o Access trocou). */
export type BuscarChaves = (dominioDoTime: string, renovar?: boolean) => Promise<ChaveJwk[]>

const VALIDADE_CHAVES_MS = 60 * 60 * 1000
/** Token inventado não vira uma busca por requisição. */
const INTERVALO_RENOVAR_MS = 60 * 1000
const FOLGA_RELOGIO_S = 60
let cacheChaves: { dominio: string; chaves: ChaveJwk[]; em: number } | null = null

export const buscarChavesDoTime: BuscarChaves = async (dominio, renovar = false) => {
  const validade = renovar ? INTERVALO_RENOVAR_MS : VALIDADE_CHAVES_MS
  if (cacheChaves && cacheChaves.dominio === dominio && Date.now() - cacheChaves.em < validade) return cacheChaves.chaves
  const r = await fetch(`https://${dominio}/cdn-cgi/access/certs`)
  if (!r.ok) throw new Error('chaves do Access indisponíveis')
  const { keys } = (await r.json()) as { keys: ChaveJwk[] }
  cacheChaves = { dominio, chaves: keys, em: Date.now() }
  return keys
}

function deBase64Url(texto: string): Uint8Array<ArrayBuffer> {
  const b64 = texto.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
}

const lerParte = (parte: string) => JSON.parse(new TextDecoder().decode(deBase64Url(parte))) as Record<string, unknown>

export async function emailAutorizado(
  token: string | null,
  config: ConfigAcesso,
  buscar: BuscarChaves = buscarChavesDoTime,
  agoraMs: number = Date.now(),
): Promise<string | null> {
  const emails = config.emails.map((e) => e.trim().toLowerCase()).filter(Boolean)
  if (!token || !config.dominioDoTime || !config.aud || emails.length === 0) return null
  try {
    const partes = token.split('.')
    if (partes.length !== 3) return null
    const [cabecalho, corpo] = [lerParte(partes[0]), lerParte(partes[1])]
    if (cabecalho.alg !== 'RS256' || typeof cabecalho.kid !== 'string') return null

    const agora = agoraMs / 1000
    const audiencias = Array.isArray(corpo.aud) ? corpo.aud : [corpo.aud]
    if (corpo.iss !== `https://${config.dominioDoTime}`) return null
    if (!audiencias.includes(config.aud)) return null
    if (typeof corpo.exp !== 'number' || corpo.exp <= agora - FOLGA_RELOGIO_S) return null
    if (typeof corpo.nbf === 'number' && corpo.nbf > agora + FOLGA_RELOGIO_S) return null
    const email = typeof corpo.email === 'string' ? corpo.email.toLowerCase() : ''
    if (!emails.includes(email)) return null

    const doToken = (k: ChaveJwk) => k.kid === cabecalho.kid
    const jwk =
      (await buscar(config.dominioDoTime)).find(doToken) ?? (await buscar(config.dominioDoTime, true)).find(doToken)
    if (!jwk) return null
    const chave = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    )
    const confere = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      chave,
      deBase64Url(partes[2]),
      new TextEncoder().encode(`${partes[0]}.${partes[1]}`),
    )
    return confere ? email : null
  } catch {
    return null
  }
}
