/**
 * Endereço e token do módulo banco. São deste aparelho: moram num banco IndexedDB
 * à parte (`prumo-banco`), que nem o backup exportado nem o "baixar dados brutos"
 * da tela de erro leem.
 */
import { createStore, del, get, set } from 'idb-keyval'

export interface ConfigBanco {
  /** Vazio no app hospedado: os saldos vêm da mesma origem. */
  url: string
  token: string
}

/** Build do app hospedado (`npm run build:web`): o módulo nasce ligado, sem nada a colar. */
export const MESMA_ORIGEM = import.meta.env.VITE_BANCO_MESMA_ORIGEM === '1'

const CHAVE = 'config'
// o banco só é criado quando alguém usa: com o módulo nunca ligado, ler não muda nada no app
const banco = () => createStore('prumo-banco', 'modulo')

export async function lerConfigBanco(): Promise<ConfigBanco | null> {
  if (MESMA_ORIGEM) return { url: '', token: '' }
  return (await get<ConfigBanco>(CHAVE, banco())) ?? null
}

export async function gravarConfigBanco(config: ConfigBanco): Promise<void> {
  await set(CHAVE, config, banco())
}

export async function apagarConfigBanco(): Promise<void> {
  await del(CHAVE, banco())
}
