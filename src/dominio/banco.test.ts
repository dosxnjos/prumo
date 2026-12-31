import { describe, expect, it } from 'vitest'
import {
  atualizarContas,
  avisosDeVencimento,
  diasAte,
  ehRespostaSaldos,
  formatarSaldoEm,
  type ContaExterna,
  type PessoaSaldos,
  type RespostaSaldos,
} from './banco'

const pessoa = (id: string, extras: Partial<PessoaSaldos> = {}): PessoaSaldos => ({
  id,
  rotulo: `Conta ${id}`,
  estado: 'ok',
  contas: [{ id: `conta-${id}`, nome: 'x', saldoCentavos: 500, saldoEm: '2026-12-31T03:00:00.000Z' }],
  secretVenceEm: null,
  consentimentoVenceEm: null,
  ...extras,
})

const resposta = (...pessoas: PessoaSaldos[]): RespostaSaldos => ({ geradoEm: '2026-12-31T12:00:00.000Z', pessoas })

const guardada = (pessoaId: string, extras: Partial<ContaExterna> = {}): ContaExterna => ({
  idExterno: `conta-${pessoaId}`,
  pessoaId,
  membroId: 'm1',
  rotulo: 'antigo',
  saldoCentavos: 100,
  saldoEm: '2026-12-30T03:00:00.000Z',
  ...extras,
})

describe('atualizarContas', () => {
  it('troca o saldo e mantém o membro escolhido', () => {
    expect(atualizarContas([guardada('p1')], resposta(pessoa('p1')))).toEqual([
      {
        idExterno: 'conta-p1',
        pessoaId: 'p1',
        membroId: 'm1',
        rotulo: 'Conta p1',
        saldoCentavos: 500,
        saldoEm: '2026-12-31T03:00:00.000Z',
      },
    ])
  })

  it('pessoa com erro mantém o último saldo, sem afetar a outra', () => {
    const novas = atualizarContas(
      [guardada('p1'), guardada('p2')],
      resposta(pessoa('p1', { estado: 'erro', erro: 'indisponivel', contas: [] }), pessoa('p2')),
    )
    expect(novas.map((c) => [c.pessoaId, c.saldoCentavos])).toEqual([
      ['p1', 100],
      ['p2', 500],
    ])
  })

  it('pessoa que saiu da configuração some', () => {
    expect(atualizarContas([guardada('p9')], resposta(pessoa('p1'))).map((c) => c.pessoaId)).toEqual(['p1'])
  })
})

describe('vencimentos', () => {
  const agora = new Date('2026-12-31T12:00:00')

  it('avisa só perto do prazo', () => {
    expect(avisosDeVencimento(pessoa('p1', { secretVenceEm: '2027-06-29' }), agora)).toEqual([])
    expect(avisosDeVencimento(pessoa('p1', { secretVenceEm: '2027-01-05' }), agora)).toEqual([
      'a chave de acesso ao banco vence em 5 dias',
    ])
    expect(avisosDeVencimento(pessoa('p1', { secretVenceEm: '2026-12-31' }), agora)[0]).toContain('vence hoje')
    expect(avisosDeVencimento(pessoa('p1', { consentimentoVenceEm: '2026-12-01T00:00:00Z' }), agora)[0]).toContain(
      'venceu',
    )
  })

  it('data ausente ou ilegível não vira aviso', () => {
    expect(diasAte(null, agora)).toBeNull()
    expect(diasAte('logo', agora)).toBeNull()
  })
})

describe('formatação e conferência da resposta', () => {
  it('data e hora do aparelho', () => {
    expect(formatarSaldoEm(new Date(2026, 11, 31, 0, 42).toISOString())).toBe('31/12, 00h42')
    expect(formatarSaldoEm('x')).toBe('data desconhecida')
  })

  it('recusa o que não é o contrato', () => {
    expect(ehRespostaSaldos(resposta(pessoa('p1')))).toBe(true)
    for (const ruim of [null, {}, { pessoas: [{}] }, resposta(pessoa('p1', { contas: [{ saldoCentavos: 1.5 } as never] }))]) {
      expect(ehRespostaSaldos(ruim)).toBe(false)
    }
  })
})
