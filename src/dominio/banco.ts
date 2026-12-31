/**
 * Módulo banco: tipos do contrato `GET /saldos` (o Worker devolve, o app lê) e as
 * regras puras do cartão de saldos. Sem IO, sem React.
 */

export type EstadoPessoa = 'ok' | 'falta-ligar' | 'erro'
export type MotivoErro = 'credencial' | 'autorizacao' | 'indisponivel'

export interface ContaSaldo {
  id: string
  nome: string
  saldoCentavos: number
  /** Quando o banco foi lido pela última vez (ISO), não a hora da consulta. */
  saldoEm: string
}

export interface PessoaSaldos {
  /** 'p1', 'p2'... — posição na configuração do Worker. */
  id: string
  rotulo: string
  estado: EstadoPessoa
  erro?: MotivoErro
  contas: ContaSaldo[]
  /** `AAAA-MM-DD`, vem da configuração: a API só avisa depois de vencido. */
  secretVenceEm: string | null
  /** ISO; `null` = sem prazo. */
  consentimentoVenceEm: string | null
}

export interface RespostaSaldos {
  geradoEm: string
  pessoas: PessoaSaldos[]
}

/** O que o app guarda do último saldo visto, para abrir sem rede. */
export interface ContaExterna {
  idExterno: string
  pessoaId: string
  /** Vazio = ainda não ligada a um membro do espaço. */
  membroId: string
  rotulo: string
  saldoCentavos: number
  saldoEm: string
}

/** Aviso antes do vencimento do secret ou da autorização. */
export const DIAS_AVISO_VENCIMENTO = 14

/**
 * Atualiza o que está guardado com o que o Worker acabou de responder. Pessoa que
 * falhou ou não veio mantém o último saldo; o membro escolhido pelo usuário fica.
 */
export function atualizarContas(guardadas: ContaExterna[], resposta: RespostaSaldos): ContaExterna[] {
  const membroPorPessoa = new Map(guardadas.map((c) => [c.pessoaId, c.membroId]))
  return resposta.pessoas.flatMap((pessoa) => {
    if (pessoa.estado !== 'ok') return guardadas.filter((c) => c.pessoaId === pessoa.id)
    return pessoa.contas.map((conta) => ({
      idExterno: conta.id,
      pessoaId: pessoa.id,
      membroId: membroPorPessoa.get(pessoa.id) ?? '',
      rotulo: pessoa.rotulo,
      saldoCentavos: conta.saldoCentavos,
      saldoEm: conta.saldoEm,
    }))
  })
}

/** Dias inteiros até `iso` (negativo = já venceu). `null` se não há data válida. */
export function diasAte(iso: string | null, agora: Date): number | null {
  if (!iso) return null
  const alvo = Date.parse(iso.length === 10 ? `${iso}T23:59:59` : iso)
  if (Number.isNaN(alvo)) return null
  return Math.floor((alvo - agora.getTime()) / 86_400_000)
}

export function avisosDeVencimento(pessoa: PessoaSaldos, agora: Date): string[] {
  const avisos: string[] = []
  const itens: [string, string | null][] = [
    ['a chave de acesso ao banco', pessoa.secretVenceEm],
    ['a autorização do banco', pessoa.consentimentoVenceEm],
  ]
  for (const [nome, data] of itens) {
    const dias = diasAte(data, agora)
    if (dias === null || dias > DIAS_AVISO_VENCIMENTO) continue
    if (dias < 0) avisos.push(`${nome} venceu: troque para voltar a atualizar`)
    else if (dias === 0) avisos.push(`${nome} vence hoje`)
    else avisos.push(`${nome} vence em ${dias} ${dias === 1 ? 'dia' : 'dias'}`)
  }
  return avisos
}

/** "31/12, 00h42" na hora do aparelho. */
export function formatarSaldoEm(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'data desconhecida'
  const dois = (n: number) => String(n).padStart(2, '0')
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}, ${dois(d.getHours())}h${dois(d.getMinutes())}`
}

/** Confere a forma do que veio da rede antes de gravar por cima do que o usuário tem. */
export function ehRespostaSaldos(x: unknown): x is RespostaSaldos {
  const r = x as RespostaSaldos | null
  return (
    !!r &&
    Array.isArray(r.pessoas) &&
    r.pessoas.every(
      (p) =>
        !!p &&
        typeof p.id === 'string' &&
        typeof p.rotulo === 'string' &&
        (p.estado === 'ok' || p.estado === 'falta-ligar' || p.estado === 'erro') &&
        Array.isArray(p.contas) &&
        p.contas.every(
          (c) =>
            !!c &&
            typeof c.id === 'string' &&
            Number.isSafeInteger(c.saldoCentavos) &&
            typeof c.saldoEm === 'string',
        ),
    )
  )
}
