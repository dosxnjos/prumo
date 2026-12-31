// @vitest-environment jsdom
// O app inteiro, com o módulo banco desligado e ligado. Dados fictícios.
import 'fake-indexeddb/auto'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { gravarConfigBanco } from '../dados/banco-config'
import { buscarSaldos, normalizarUrl } from '../dados/banco-cliente'
import { atualizarContasExternas, definirEspacoAtivoId, storeLocal } from '../dados/store-local'
import type { RespostaSaldos } from '../dominio/banco'

;(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

async function esperar(voltas = 20) {
  for (let i = 0; i < voltas; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10))
    })
  }
}

const SALDOS: RespostaSaldos = {
  geradoEm: '2026-12-31T12:00:00.000Z',
  pessoas: [
    {
      id: 'p1',
      rotulo: 'Conta 1',
      estado: 'ok',
      contas: [{ id: 'c1', nome: 'x', saldoCentavos: 123456, saldoEm: '2026-12-31T03:00:00.000Z' }],
      secretVenceEm: null,
      consentimentoVenceEm: null,
    },
    { id: 'p2', rotulo: 'Conta 2', estado: 'falta-ligar', contas: [], secretVenceEm: null, consentimentoVenceEm: null },
  ],
}

const config = { url: 'https://saldos.example', token: 'x'.repeat(40) }

describe('módulo banco no app', () => {
  let container: HTMLDivElement
  let root: Root
  let espacoId: string
  const rede = vi.fn<typeof fetch>()

  beforeEach(async () => {
    vi.stubGlobal('fetch', rede)
    rede.mockReset()
    const espaco = await storeLocal.criarEspaco('Teste')
    espacoId = espaco.id
    await definirEspacoAtivoId(espaco.id)
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
    const { apagarConfigBanco } = await import('../dados/banco-config')
    await apagarConfigBanco()
    for (const e of await storeLocal.listarEspacos()) await storeLocal.apagarEspaco(e.id)
  })

  async function abrir() {
    act(() => root.render(<App />))
    await esperar()
  }

  it('desligado: nenhum pedido sai e nada novo aparece na tela', async () => {
    await abrir()
    expect(container.querySelector('.tela-mes')).not.toBeNull()
    expect(container.querySelector('.cartao-saldos')).toBeNull()
    expect(rede).not.toHaveBeenCalled()
  })

  it('ligado: mostra o saldo com a data, a pessoa sem conta, e guarda o último', async () => {
    await gravarConfigBanco(config)
    rede.mockImplementation(async () => new Response(JSON.stringify(SALDOS)))
    await abrir()

    const cartao = container.querySelector('.cartao-saldos')!
    expect(cartao.textContent).toContain('1.234,56')
    expect(cartao.textContent).toContain('saldo de ')
    expect(cartao.textContent).toContain('falta ligar')
    expect(rede.mock.calls[0][0]).toBe('https://saldos.example/saldos')
    expect((await storeLocal.carregar(espacoId)).contasExternas).toHaveLength(1)

    const backup = await storeLocal.exportarJSON(espacoId)
    expect(backup).not.toContain(config.token)
    expect(backup).not.toContain('saldos.example')
  })

  it('sem rede: mostra o último saldo e diz por quê', async () => {
    await gravarConfigBanco(config)
    await atualizarContasExternas(espacoId, () => [
      {
        idExterno: 'c1',
        pessoaId: 'p1',
        membroId: '',
        rotulo: 'Conta 1',
        saldoCentavos: 777,
        saldoEm: '2026-12-30T03:00:00.000Z',
      },
    ])
    rede.mockRejectedValue(new TypeError('sem rede'))
    await abrir()

    const cartao = container.querySelector('.cartao-saldos')!
    expect(cartao.textContent).toContain('7,77')
    expect(cartao.textContent).toContain('sem conexão')
    expect(cartao.textContent).toContain('mostrando o último saldo')
  })

  it('desligar apaga o saldo guardado de todos os espaços', async () => {
    const outro = await storeLocal.criarEspaco('Outro')
    const conta = { idExterno: 'c1', pessoaId: 'p1', membroId: '', rotulo: 'Conta 1', saldoCentavos: 1, saldoEm: '' }
    await atualizarContasExternas(outro.id, () => [conta])
    await gravarConfigBanco(config)
    rede.mockImplementation(async () => new Response(JSON.stringify(SALDOS)))
    await abrir()

    const clicar = async (texto: RegExp) => {
      const botao = [...document.querySelectorAll('button')].find((b) => texto.test(b.textContent + (b.ariaLabel ?? '') + b.title))
      expect(botao, String(texto)).toBeTruthy()
      act(() => botao!.click())
      await esperar()
    }
    await clicar(/⚙/)
    await clicar(/módulo banco/)
    await clicar(/desligar/)

    expect((await storeLocal.carregar(espacoId)).contasExternas ?? []).toEqual([])
    expect((await storeLocal.carregar(outro.id)).contasExternas ?? []).toEqual([])
    expect(container.querySelector('.cartao-saldos')).toBeNull()
  })

  it('atualizar saldo não apaga regra nem config', async () => {
    const antes = await storeLocal.carregar(espacoId)
    await storeLocal.salvar(espacoId, { ...antes, config: { ...antes.config, reservaAtualCentavos: 42 } })
    await atualizarContasExternas(espacoId, () => [])
    const depois = await storeLocal.carregar(espacoId)
    expect(depois.config.reservaAtualCentavos).toBe(42)
    expect(depois.regras).toEqual([])
  })
})

describe('cliente de saldos', () => {
  it('só manda o token por conexão cifrada', () => {
    expect(normalizarUrl(' https://a.example/saldos/ ')).toBe('https://a.example')
    expect(normalizarUrl('http://127.0.0.1:8787')).toBe('http://127.0.0.1:8787')
    expect(() => normalizarUrl('http://a.example')).toThrow(/https/)
    expect(() => normalizarUrl('a.example')).toThrow(/endereço/)
  })

  it('token recusado e resposta estranha viram mensagem, nunca saldo', async () => {
    await expect(buscarSaldos(config, async () => new Response('', { status: 401 }))).rejects.toThrow(/token recusado/)
    await expect(buscarSaldos(config, async () => new Response('<html>'))).rejects.toThrow(/resposta inesperada/)
    await expect(
      buscarSaldos({ url: '', token: '' }, async () => new Response('', { status: 403 })),
    ).rejects.toThrow(/login venceu/)
  })
})
