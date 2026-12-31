# Prumo

Finanças da casa, no prumo. App de finanças pessoais local-first: substitui
a planilha de fluxo de caixa por um motor de recorrência em data absoluta
(nada de "daqui a 7 meses" — é "volta a pagar em mar/2027").

⚠️ **Os seus lançamentos não saem do aparelho.** Ficam no IndexedDB local, e
**você é o único backup**: use o botão de exportar (Configurações ⚙︎) com
frequência. A única exceção é o [módulo banco](#módulo-banco-opcional), que
nasce desligado no app instalado.

> Este README cobre o setup técnico. Um guia para quem não mexe com código
> ainda não existe (é um passo futuro do roadmap).

## Rodando localmente

Pré-requisito: **Node `^20.19.0` ou `>=22.12.0`** (os scripts de `scripts/`
pedem Node 24, que roda TypeScript direto).

```bash
git clone <url-do-repo>
cd prumo
npm install
npm run dev
```

Abre em `http://localhost:5173` (ou a próxima porta livre). Testado e
funcionando em Windows e macOS (Apple Silicon incluso — as dependências
nativas, Vite/rolldown e oxlint, têm binário para `darwin-arm64`).

## Scripts

| comando | o que faz |
| --- | --- |
| `npm run dev` | sobe o servidor de desenvolvimento |
| `npm run build` | build de produção em `dist/` (typecheck + bundle), usado pelo app desktop |
| `npm run build:web` | build do app hospedado em `dist-web/` (módulo banco ligado, mesma origem) |
| `npm test` | roda a suíte de testes (vitest) |
| `npm run lint` | lint (oxlint) |
| `npm run preview` | serve o `dist/` já buildado, para conferir antes de publicar |
| `npm run publicar -- banco\|app` | publica os Workers na Cloudflare de quem roda |
| `npm run provar` | confere o que está publicado, sem mostrar valor |
| `npm run banco -- …` | troca chave secreta, liga conta, copia endereço e token |

## Estrutura

- `src/dominio/` — motor puro (tipos, recorrência, projeção, dinheiro). Sem
  React, sem IO. É o coração testado do app.
- `src/dados/` — persistência (interface `Store` + implementação sobre
  IndexedDB). Única fronteira que um módulo online trocaria no futuro.
- `src/app/` — telas e componentes React.
- `workers/banco/` — lê os saldos na Pluggy e guarda as chaves.
- `workers/app/` — serve o app hospedado atrás do Cloudflare Access.
- `scripts/` — publicar, configurar o Access e trocar chaves.
- `docs/` — como funciona, armadilhas conhecidas, como empacotar como app
  desktop.
- `roadmap/` — o roadmap completo do projeto, com o que já foi feito e o
  que falta.

## Módulo banco (opcional)

Mostra o saldo da conta corrente de cada pessoa da casa, com a data do saldo
(o banco atualiza uma vez por dia no plano gratuito).

```
app ──(token)──▶ Worker prumo-banco ──▶ Pluggy (chaves só no Worker)
navegador ──(login por e-mail)──▶ Worker prumo (app + /api/saldos) ──▶ prumo-banco
```

**O que sai do aparelho com o módulo ligado:** um pedido de leitura ao seu
próprio Worker. Nenhum lançamento é enviado. O Worker fala com a Pluggy, que
já tem acesso à conta pela autorização de cada pessoa.

- O endereço e o token ficam num banco local separado, fora do backup.
- O último saldo lido entra em `contasExternas` do espaço (e portanto no
  backup). Desligar o módulo apaga de todos os espaços.
- A chave secreta da Pluggy vence a cada 180 dias: o app avisa 14 dias antes.
  Para trocar, copie a chave nova e rode `npm run banco -- chave 1` (ou `2`).

**No app hospedado** os dois veem os mesmos saldos, mas os **lançamentos ficam
em cada aparelho**: o que uma pessoa lança não aparece para a outra. Para levar
dados de um aparelho a outro, exportar e importar o backup. Sem rede, o
hospedado não abre (não há service worker).

## App desktop (opcional)

Dá para empacotar como app instalável (Windows/macOS/Linux via Tauri) — ver
[`docs/empacotar-desktop.md`](docs/empacotar-desktop.md). O app desktop usa
um perfil de navegador isolado: não compartilha dados com o navegador
comum, então a migração é via exportar/importar JSON.

## Estado do projeto

Marco A ("chega de planilha") está completo — ver
[`roadmap/2026-08-05-melhoria-app-prumo.md`](roadmap/2026-08-05-melhoria-app-prumo.md)
para o roadmap inteiro, decisões de arquitetura e o que ainda falta.
