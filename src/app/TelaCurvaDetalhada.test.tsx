// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { TelaCurvaDetalhada } from './TelaCurvaDetalhada'
import { ProvedorEspaco } from './ContextoEspaco'
import { definirEspacoAtivoId, storeLocal } from '../dados/store-local'
import { mesAtual, rotulo, somarMeses } from '../dominio/mes'

;(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

describe('TelaCurvaDetalhada — balão', () => {
  it('em caixa mais larga que o desenho, o balão mostra o mês sob o ponteiro', async () => {
    const espaco = await storeLocal.criarEspaco('Casa')
    await definirEspacoAtivoId(espaco.id)
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    act(() => {
      root.render(
        <ProvedorEspaco>
          <TelaCurvaDetalhada onFechar={() => {}} />
        </ProvedorEspaco>,
      )
    })
    for (let i = 0; i < 20; i++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 10))
      })
    }

    const svg = document.querySelector('.grafico-curva-grande')!
    // 920x220 para um desenho 900x260: escala 220/260 e margens dos lados
    svg.getBoundingClientRect = () => ({ left: 0, width: 920, height: 220 }) as DOMRect
    const escala = 220 / 260
    const margem = (920 - 900 * escala) / 2
    const terceiroPonto = 76 + 2 * ((900 - 76 - 12) / 11)
    act(() => {
      svg.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: margem + terceiroPonto * escala }))
    })

    expect(document.querySelector('.tooltip-curva')!.textContent).toContain(rotulo(somarMeses(mesAtual(), 2)))
    act(() => root.unmount())
    container.remove()
  })
})
