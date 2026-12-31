import { WorkerEntrypoint } from 'cloudflare:workers'
import { atender } from './http.ts'
import { lerSaldos, type Ambiente } from './saldos.ts'

/**
 * Entrada interna, chamada só pelo Worker do app hospedado (service binding). Não
 * tem rota na internet: quem confere o login é o Worker de lá. Assim as chaves do
 * banco moram num Worker só.
 */
export class Saldos extends WorkerEntrypoint<Ambiente> {
  ler() {
    return lerSaldos(this.env)
  }
}

export default {
  fetch: (requisicao: Request, env: Ambiente) => atender(requisicao, env),
}
