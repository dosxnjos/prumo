/**
 * Prova do que está publicado, sem mostrar saldo, conta nem chave: só status,
 * estado de cada pessoa, tipo do saldo e data.
 *   npm run provar
 */
import { ehRespostaSaldos } from '../src/dominio/banco.ts'
import { Aviso, contaPessoal, exigir, lerCofre, loginDoAccess } from './comum.ts'

let falhas = 0
function conferir(nome: string, ok: boolean, detalhe: string): void {
  if (!ok) falhas++
  console.log(`${ok ? 'ok    ' : 'FALHOU'} ${nome}: ${detalhe}`)
}

try {
  const cofre = lerCofre()
  const conta = await contaPessoal(cofre)
  const banco = `${exigir(cofre, 'PRUMO_BANCO_URL')}/saldos`
  const app = `https://prumo.${conta.subdominio}.workers.dev`

  const semNada = await fetch(banco)
  conferir('banco sem token', semNada.status === 401, `${semNada.status}`)
  const errado = await fetch(banco, { headers: { Authorization: `Bearer ${'x'.repeat(43)}` } })
  conferir('banco com token errado', errado.status === 401, `${errado.status}`)
  const certo = await fetch(banco, { headers: { Authorization: `Bearer ${exigir(cofre, 'PRUMO_BANCO_TOKEN')}` } })
  const corpo: unknown = await certo.json().catch(() => null)
  conferir('banco com token', certo.status === 200 && ehRespostaSaldos(corpo), `${certo.status}`)
  if (ehRespostaSaldos(corpo)) {
    for (const p of corpo.pessoas) {
      conferir(
        `  ${p.id}`,
        p.estado === 'ok' && p.contas.length > 0,
        `${p.estado}${p.erro ? ` (${p.erro})` : ''}, ${p.contas.length} conta(s), saldo em ${p.contas.map((c) => c.saldoEm).join(', ') || '-'}`,
      )
    }
  }
  const raiz = await fetch(banco.replace('/saldos', '/'))
  conferir('banco não serve o app', raiz.status === 404, `${raiz.status}`)

  if (cofre.PRUMO_ACCESS_TEAM_DOMAIN) {
    for (const caminho of ['/', '/api/saldos', '/index.html', '/manifest.webmanifest']) {
      for (const [quem, headers] of [
        ['sem login', {}],
        ['com JWT falso', { 'Cf-Access-Jwt-Assertion': 'a.b.c', Cookie: 'CF_Authorization=a.b.c' }],
      ] as const) {
        const r = await fetch(app + caminho, { headers, redirect: 'manual' })
        conferir(`app ${caminho} ${quem}`, r.status === 302 || r.status === 401 || r.status === 403, `${r.status}`)
      }
    }
    const { time } = await loginDoAccess(app)
    conferir('app manda para o login do time', time === cofre.PRUMO_ACCESS_TEAM_DOMAIN, time ? 'sim' : 'não')
  } else {
    console.log('(app hospedado ainda sem login configurado: não conferido)')
  }
  if (falhas > 0) process.exitCode = 1
} catch (e) {
  console.error(e instanceof Aviso ? e.message : e)
  process.exitCode = 1
}
