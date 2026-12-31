/**
 * Publica na Cloudflare pessoal.
 *   npm run publicar -- banco   → prumo-banco (app instalado) com as chaves
 *   npm run publicar -- app     → prumo (app hospedado); exige o login já configurado
 * O app hospedado vem de `dist-web/`: rode `npm run build:web` antes.
 */
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  Aviso,
  contaPessoal,
  exigir,
  gravarNoCofre,
  lerCofre,
  loginDoAccess,
  nomePluggy,
  RAIZ,
  wrangler,
  type Cofre,
  type ContaCloudflare,
} from './comum.ts'

const BANCO = 'workers/banco/wrangler.jsonc'
const APP = 'workers/app/wrangler.jsonc'

function segredosDoBanco(cofre: Cofre): Record<string, string> {
  const segredos: Record<string, string> = { TOKEN_APP: exigir(cofre, 'PRUMO_BANCO_TOKEN') }
  for (const n of [1, 2]) {
    segredos[`PESSOA_${n}_CLIENT_ID`] = exigir(cofre, nomePluggy(n, 'CLIENT_ID'))
    segredos[`PESSOA_${n}_CLIENT_SECRET`] = exigir(cofre, nomePluggy(n, 'CLIENT_SECRET'))
    // sem itemId a pessoa aparece como "falta ligar"
    segredos[`PESSOA_${n}_ITENS`] = cofre[nomePluggy(n, 'ITEM_NUBANK')]?.trim() ?? ''
    const vence = cofre[nomePluggy(n, 'SECRET_VENCE')]?.trim()
    if (vence) segredos[`PESSOA_${n}_SECRET_VENCE`] = vence
  }
  return segredos
}

async function publicarBanco(conta: ContaCloudflare): Promise<void> {
  let cofre = lerCofre()
  if (!cofre.PRUMO_BANCO_TOKEN?.trim()) {
    gravarNoCofre('PRUMO_BANCO_TOKEN', randomBytes(32).toString('base64url'))
    cofre = lerCofre()
  }
  const url = `https://prumo-banco.${conta.subdominio}.workers.dev`
  wrangler(conta, ['deploy', '--config', BANCO])
  wrangler(conta, ['secret', 'bulk', '--config', BANCO], JSON.stringify(segredosDoBanco(cofre)))
  if (cofre.PRUMO_BANCO_URL !== url) gravarNoCofre('PRUMO_BANCO_URL', url)
  console.log(`ok: ${url}`)
}

async function publicarApp(conta: ContaCloudflare): Promise<void> {
  const cofre = lerCofre()
  if (!existsSync(join(RAIZ, 'dist-web', 'index.html'))) throw new Aviso('rode antes: npm run build:web')
  const segredos = {
    ACCESS_AUD: exigir(cofre, 'PRUMO_ACCESS_AUD'),
    ACCESS_TEAM_DOMAIN: exigir(cofre, 'PRUMO_ACCESS_TEAM_DOMAIN'),
    ACCESS_EMAILS: exigir(cofre, 'PRUMO_ACESSO_EMAILS'),
  }
  const url = `https://prumo.${conta.subdominio}.workers.dev`
  wrangler(conta, ['deploy', '--config', APP])
  wrangler(conta, ['secret', 'bulk', '--config', APP], JSON.stringify(segredos))
  for (const caminho of ['/', '/api/saldos']) {
    const { time, status } = await loginDoAccess(url + caminho)
    if (time !== segredos.ACCESS_TEAM_DOMAIN) {
      throw new Aviso(`ALERTA: ${url}${caminho} respondeu ${status} sem mandar para o login. Confira o Access.`)
    }
  }
  console.log(`ok: ${url} (manda para o login)`)
}

try {
  const alvo = process.argv[2]
  if (alvo !== 'banco' && alvo !== 'app') throw new Aviso('uso: npm run publicar -- banco|app')
  const conta = await contaPessoal(lerCofre())
  await (alvo === 'banco' ? publicarBanco(conta) : publicarApp(conta))
} catch (e) {
  console.error(e instanceof Aviso ? e.message : e)
  process.exitCode = 1
}
