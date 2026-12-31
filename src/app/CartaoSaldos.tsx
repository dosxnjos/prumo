import { MESMA_ORIGEM } from '../dados/banco-config'
import { avisosDeVencimento, formatarSaldoEm, type ContaExterna, type PessoaSaldos } from '../dominio/banco'
import { formatarBRL } from '../dominio/dinheiro'
import type { EstadoBanco } from './useBanco'
import { useEspaco } from './useEspaco'

const MOTIVOS = {
  credencial: 'a chave de acesso ao banco foi recusada: precisa trocar',
  autorizacao: 'a autorização do banco venceu: refaça a conexão no Pluggy Passport',
  indisponivel: 'o banco não respondeu agora',
} as const

interface Props {
  banco: EstadoBanco
  onConfigurar: () => void
}

/** Uma linha por pessoa. Sem resposta da rede, sai do que ficou guardado. */
function linhas(pessoas: PessoaSaldos[] | undefined, guardadas: ContaExterna[]) {
  const ids = pessoas ? pessoas.map((p) => p.id) : [...new Set(guardadas.map((c) => c.pessoaId))]
  return ids.map((id) => {
    const pessoa = pessoas?.find((p) => p.id === id)
    const contas = guardadas.filter((c) => c.pessoaId === id)
    return { id, pessoa, contas, rotulo: pessoa?.rotulo ?? contas[0]?.rotulo ?? id }
  })
}

export function CartaoSaldos({ banco, onConfigurar }: Props) {
  const { espacoAtivo, dados } = useEspaco()
  if (!banco.config || !espacoAtivo) return null

  const guardadas = dados?.contasExternas ?? []
  const agora = new Date()
  const todas = linhas(banco.resposta?.pessoas, guardadas)

  return (
    <section className="cartao-saldos" aria-label="saldos no banco">
      <div className="cabecalho-saldos">
        <h2>Saldos no banco</h2>
        <button type="button" className="fantasma" onClick={banco.atualizar} disabled={banco.consultando}>
          {banco.consultando ? 'consultando…' : 'atualizar'}
        </button>
      </div>

      {banco.erro && (
        <p className="aviso-saldos" role="status">
          {banco.erro}
          {guardadas.length > 0 && ' (mostrando o último saldo)'}
        </p>
      )}

      <ul>
        {todas.map(({ id, pessoa, contas, rotulo }) => {
          const membro = espacoAtivo.membros.find((m) => m.id === contas[0]?.membroId)
          return (
            <li key={id} style={{ borderColor: membro?.cor ?? 'var(--linha)' }}>
              <div className="dono-saldo">
                <span>{membro?.nome ?? rotulo}</span>
                {!membro && contas.length > 0 && (
                  <button type="button" className="fantasma de-quem" onClick={onConfigurar}>
                    de quem é?
                  </button>
                )}
              </div>

              {contas.map((c) => (
                <div key={c.idExterno} className="linha-saldo">
                  <strong className={`valor ${c.saldoCentavos < 0 ? 'saida' : ''}`}>
                    {formatarBRL(c.saldoCentavos)}
                  </strong>
                  <span className="data-saldo">saldo de {formatarSaldoEm(c.saldoEm)}</span>
                </div>
              ))}

              {pessoa?.estado === 'falta-ligar' && <p className="aviso-saldos">falta ligar a conta</p>}
              {pessoa?.estado === 'erro' && <p className="aviso-saldos">{MOTIVOS[pessoa.erro ?? 'indisponivel']}</p>}
              {pessoa &&
                avisosDeVencimento(pessoa, agora).map((aviso) => (
                  <p key={aviso} className="aviso-saldos">
                    {aviso}
                  </p>
                ))}
            </li>
          )
        })}
      </ul>

      {todas.length === 0 && !banco.erro && (
        <p className="microcopy">{banco.consultando ? 'buscando os saldos…' : 'nenhuma conta ainda'}</p>
      )}

      {MESMA_ORIGEM && (
        <p className="microcopy limite-aparelho">
          Os saldos são os mesmos para os dois. Os lançamentos ficam só neste aparelho: o que uma pessoa lança não
          aparece para a outra. Para levar dados de outro aparelho, exporte o backup lá e importe aqui.
        </p>
      )}
    </section>
  )
}
