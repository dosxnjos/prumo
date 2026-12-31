import { useState } from 'react'
import { MESMA_ORIGEM, type ConfigBanco } from '../dados/banco-config'
import { buscarSaldos, ErroBanco, normalizarUrl } from '../dados/banco-cliente'
import type { RespostaSaldos } from '../dominio/banco'
import { Modal } from './Modal'
import type { EstadoBanco } from './useBanco'
import { useEspaco } from './useEspaco'

const ESTADOS = { ok: 'lendo o saldo', 'falta-ligar': 'falta ligar', erro: 'com erro' } as const

function resumo(r: RespostaSaldos): string {
  if (r.pessoas.length === 0) return 'conectou, mas o servidor não tem nenhuma conta configurada'
  return `conectou. ${r.pessoas.map((p) => `${p.rotulo}: ${ESTADOS[p.estado]}`).join('; ')}`
}

interface Props {
  banco: EstadoBanco
  onFechar: () => void
}

export function ModuloBanco({ banco, onFechar }: Props) {
  const { espacoAtivo, dados, atualizarContas } = useEspaco()
  const [url, setUrl] = useState(banco.config?.url ?? '')
  const [token, setToken] = useState(banco.config?.token ?? '')
  const [mensagem, setMensagem] = useState<string | null>(null)
  const [testando, setTestando] = useState(false)

  if (!espacoAtivo) return null

  function montar(): ConfigBanco {
    if (MESMA_ORIGEM) return { url: '', token: '' }
    const limpo = token.trim()
    if (!limpo) throw new ErroBanco('cole o token')
    return { url: normalizarUrl(url), token: limpo }
  }

  async function testar(): Promise<boolean> {
    setTestando(true)
    setMensagem(null)
    try {
      setMensagem(resumo(await buscarSaldos(montar())))
      return true
    } catch (e) {
      setMensagem(e instanceof ErroBanco ? e.message : 'não consegui testar')
      return false
    } finally {
      setTestando(false)
    }
  }

  async function salvar() {
    let config: ConfigBanco
    try {
      config = montar()
    } catch (e) {
      setMensagem(e instanceof ErroBanco ? e.message : 'confira o endereço e o token')
      return
    }
    await banco.ligar(config)
    onFechar()
  }

  async function desligar() {
    await banco.desligar()
    onFechar()
  }

  const pessoas = new Map((dados?.contasExternas ?? []).map((c) => [c.pessoaId, c]))

  return (
    <Modal onFechar={onFechar} onSubmit={MESMA_ORIGEM ? undefined : salvar} className="config-financeira" titulo="Módulo banco">
      <h2>Módulo banco</h2>
      <p className="subtitulo">
        Mostra o saldo das contas. Ligado, este aparelho consulta o seu servidor de saldos; nada do que você lança é
        enviado.
      </p>

      {!MESMA_ORIGEM && (
        <fieldset className="secao-config">
          <legend>Servidor de saldos</legend>
          <label>
            Endereço
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://…"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <label>
            Token
            <input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" />
          </label>
          <p className="microcopy">ficam só neste aparelho, fora do backup.</p>
        </fieldset>
      )}

      {pessoas.size > 0 && (
        <fieldset className="secao-config">
          <legend>De quem é cada conta</legend>
          {[...pessoas.values()].map((conta) => (
            <label key={conta.pessoaId}>
              {conta.rotulo}
              <select
                value={conta.membroId}
                onChange={(e) =>
                  atualizarContas(espacoAtivo.id, (atuais) =>
                    atuais.map((c) => (c.pessoaId === conta.pessoaId ? { ...c, membroId: e.target.value } : c)),
                  )
                }
              >
                <option value="">não ligada a um membro</option>
                {espacoAtivo.membros.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
      )}

      {mensagem && (
        <p className="preview-derivado" role="status">
          {mensagem}
        </p>
      )}

      <div className="acoes">
        {!MESMA_ORIGEM && banco.config && (
          <button type="button" className="apagar" onClick={desligar}>
            desligar
          </button>
        )}
        <button type="button" onClick={testar} disabled={testando}>
          {testando ? 'testando…' : 'testar conexão'}
        </button>
        <button type="button" onClick={onFechar}>
          fechar
        </button>
        {!MESMA_ORIGEM && (
          <button type="submit" className="salvar">
            salvar e ligar
          </button>
        )}
      </div>
    </Modal>
  )
}
