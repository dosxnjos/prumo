/** O mínimo do runtime que usamos, para não puxar um pacote de tipos inteiro. */
declare module 'cloudflare:workers' {
  export abstract class WorkerEntrypoint<Env = unknown> {
    protected env: Env
  }
}
