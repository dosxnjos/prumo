/**
 * O que os scripts do módulo banco dividem: cofre (Doppler pessoal), Cloudflare
 * pessoal e área de transferência. Nenhum valor do cofre vai à tela, a arquivo
 * ou a argumento de comando: entra e sai por stdin e variável de ambiente.
 */
import { spawnSync } from 'node:child_process'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')

/** Sempre o Doppler pessoal, nunca o do trabalho. */
const DOPPLER = ['--config-dir', process.env.PRUMO_DOPPLER_DIR ?? join(homedir(), '.doppler-pessoal')]
const PROJETO = ['-p', process.env.PRUMO_DOPPLER_PROJETO ?? 'pessoal', '-c', process.env.PRUMO_DOPPLER_CONFIG ?? 'prd']

export class Aviso extends Error {}

function rodar(comando: string, args: string[], entrada = '', env: NodeJS.ProcessEnv = process.env) {
  return spawnSync(comando, args, { input: entrada, encoding: 'utf8', env, cwd: RAIZ, windowsHide: true })
}

export type Cofre = Record<string, string | undefined>

export function lerCofre(): Cofre {
  const r = rodar('doppler', [...DOPPLER, 'secrets', 'download', ...PROJETO, '--no-file', '--format', 'json'])
  if (r.status !== 0) throw new Aviso('não consegui ler o Doppler pessoal (está logado?)')
  return JSON.parse(r.stdout) as Cofre
}

export function gravarNoCofre(nome: string, valor: string): void {
  const r = rodar('doppler', [...DOPPLER, 'secrets', 'set', nome, ...PROJETO, '--silent', '--no-interactive'], valor)
  if (r.status !== 0) throw new Aviso(`não consegui gravar ${nome} no Doppler pessoal`)
}

export function exigir(cofre: Cofre, nome: string): string {
  const v = cofre[nome]?.trim()
  if (!v) throw new Aviso(`falta ${nome} no Doppler pessoal`)
  return v
}

/** `PRUMO_PLUGGY_*` é a pessoa 1; `PRUMO_PLUGGY2_*`, a 2. */
export const nomePluggy = (n: number, campo: string) => `PRUMO_PLUGGY${n === 1 ? '' : n}_${campo}`

export interface ContaCloudflare {
  /** Variáveis de ambiente que autenticam o wrangler nesta conta. */
  ambiente: NodeJS.ProcessEnv
  subdominio: string
  api: <T>(caminho: string, init?: RequestInit, outraChave?: string) => Promise<T>
  /** Tira a chave e o número da conta de um texto antes de mostrar. */
  limpar: (texto: string) => string
}

export async function contaPessoal(cofre: Cofre): Promise<ContaCloudflare> {
  const chave = cofre.PRUMO_CF_DEPLOY?.trim() || exigir(cofre, 'BUSAO_CF_API_TOKEN')
  const id = cofre.PRUMO_CF_ACCOUNT_ID?.trim() || exigir(cofre, 'BUSAO_CF_ACCOUNT_ID')
  const limpar = (texto: string) => texto.replaceAll(chave, '***').replaceAll(id, '<conta>')
  const api = async <T>(caminho: string, init: RequestInit = {}, outraChave?: string): Promise<T> => {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${id}${caminho}`, {
      ...init,
      headers: { Authorization: `Bearer ${outraChave ?? chave}`, 'Content-Type': 'application/json' },
    })
    const j = (await r.json().catch(() => null)) as { success?: boolean; result?: T; errors?: { message?: string }[] } | null
    if (!r.ok || !j?.success) {
      const motivo = j?.errors?.map((e) => e.message).join('; ') ?? ''
      throw new Aviso(limpar(`Cloudflare respondeu ${r.status} em ${caminho || '/'} ${motivo}`))
    }
    return j.result as T
  }
  // trava: nunca publicar na conta da empresa
  const conta = await api<{ name?: string }>('')
  if (/nomura/i.test(conta.name ?? '')) throw new Aviso('a chave é da conta do Grupo: nada foi feito')
  const { subdomain } = await api<{ subdomain: string }>('/workers/subdomain')
  const ambiente: NodeJS.ProcessEnv = { ...process.env, WRANGLER_SEND_METRICS: 'false' }
  ambiente.CLOUDFLARE_API_TOKEN = chave
  ambiente.CLOUDFLARE_ACCOUNT_ID = id
  return { ambiente, subdominio: subdomain, api, limpar }
}

export function wrangler(conta: ContaCloudflare, args: string[], entrada?: string): void {
  const npx = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js')
  const r = rodar(process.execPath, [npx, '--yes', 'wrangler@4', ...args], entrada, conta.ambiente)
  if (r.status !== 0) {
    throw new Aviso(`wrangler ${args[0]} falhou:\n${conta.limpar(`${r.stdout}\n${r.stderr}`).slice(-1500)}`)
  }
}

/** Para onde o endereço manda quem não tem login. `time: null` = não passa pelo Access. */
export async function loginDoAccess(url: string): Promise<{ time: string | null; status: number }> {
  const r = await fetch(url, { redirect: 'manual' })
  const destino = r.headers.get('location')
  const host = destino ? new URL(destino, url).hostname : ''
  return { time: host.endsWith('.cloudflareaccess.com') ? host : null, status: r.status }
}

function powershell(script: string, entrada?: string): string {
  const r = rodar('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], entrada)
  if (r.status !== 0) throw new Aviso('não consegui usar a área de transferência')
  return r.stdout
}

export const lerAreaDeTransferencia = () => powershell('Get-Clipboard -Raw').trim()
export const limparAreaDeTransferencia = () => void powershell('Set-Clipboard -Value $null')
export const copiar = (valor: string) => void powershell('[Console]::In.ReadToEnd() | Set-Clipboard', valor)
