import { useCallback, useEffect, useRef, useState } from 'react'
import { apagarConfigBanco, gravarConfigBanco, lerConfigBanco, type ConfigBanco } from '../dados/banco-config'
import { buscarSaldos, ErroBanco } from '../dados/banco-cliente'
import { storeLocal } from '../dados/store-local'
import { atualizarContas as juntarContas, type RespostaSaldos } from '../dominio/banco'
import { useEspaco } from './useEspaco'

/** Voltar para o app depois disso refaz a consulta. O banco só atualiza 1x por dia. */
const REPETIR_APOS_MS = 5 * 60 * 1000

export interface EstadoBanco {
  /** `null` = módulo desligado: nenhum pedido sai do aparelho. */
  config: ConfigBanco | null
  resposta: RespostaSaldos | null
  consultando: boolean
  /** Por que o que está na tela é o último saldo guardado. */
  erro: string | null
  atualizar: () => Promise<void>
  ligar: (config: ConfigBanco) => Promise<void>
  desligar: () => Promise<void>
}

export function useBanco(): EstadoBanco {
  const { espacoAtivo, atualizarContas } = useEspaco()
  const espacoId = espacoAtivo?.id
  const [config, setConfig] = useState<ConfigBanco | null>(null)
  const [resposta, setResposta] = useState<RespostaSaldos | null>(null)
  const [consultando, setConsultando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const ultima = useRef(0)
  const pedido = useRef(0)

  useEffect(() => {
    lerConfigBanco().then(setConfig, () => setConfig(null))
  }, [])

  const consultar = useCallback(
    async (alvo: ConfigBanco) => {
      const meu = ++pedido.current
      ultima.current = Date.now()
      setConsultando(true)
      // desligado ou trocado enquanto isso (aqui ou em outra aba): não vale
      const vigente = async () => (await lerConfigBanco())?.token === alvo.token && meu === pedido.current
      try {
        if (!(await vigente())) return
        const nova = await buscarSaldos(alvo)
        if (!(await vigente())) return
        setResposta(nova)
        setErro(null)
        if (espacoId) await atualizarContas(espacoId, (atuais) => juntarContas(atuais, nova))
      } catch (e) {
        if (meu !== pedido.current) return
        // falhou: a volta da rede ou do app tenta de novo na hora
        ultima.current = 0
        setErro(e instanceof ErroBanco ? e.message : 'não consegui atualizar os saldos')
      } finally {
        if (meu === pedido.current) setConsultando(false)
      }
    },
    [espacoId, atualizarContas],
  )

  useEffect(() => {
    if (!config || !espacoId) return
    consultar(config)
    function aoVoltar() {
      if (document.visibilityState === 'visible' && config && Date.now() - ultima.current > REPETIR_APOS_MS) {
        consultar(config)
      }
    }
    document.addEventListener('visibilitychange', aoVoltar)
    window.addEventListener('online', aoVoltar)
    return () => {
      document.removeEventListener('visibilitychange', aoVoltar)
      window.removeEventListener('online', aoVoltar)
    }
  }, [config, espacoId, consultar])

  const atualizar = useCallback(async () => {
    if (config) await consultar(config)
  }, [config, consultar])

  const ligar = useCallback(async (nova: ConfigBanco) => {
    await gravarConfigBanco(nova)
    setResposta(null)
    setErro(null)
    setConfig(nova)
  }, [])

  const desligar = useCallback(async () => {
    pedido.current++
    await apagarConfigBanco()
    setConfig(null)
    setResposta(null)
    setErro(null)
    setConsultando(false)
    // todos os espaços: saldo guardado sairia no backup de cada um
    for (const espaco of await storeLocal.listarEspacos()) await atualizarContas(espaco.id, () => [])
  }, [atualizarContas])

  return { config, resposta, consultando, erro, atualizar, ligar, desligar }
}
