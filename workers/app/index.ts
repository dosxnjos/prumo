import { atenderApp, type AmbienteApp } from './http.ts'

export default {
  fetch: (requisicao: Request, env: AmbienteApp) => atenderApp(requisicao, env),
}
