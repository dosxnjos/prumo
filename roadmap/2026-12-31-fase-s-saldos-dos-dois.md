# Fase S: os saldos das duas pessoas no Prumo, pelo Pluggy Passport (2026-12-31)

Pedido do Gabriel: «Eu quero uma solução gratuita para eu poder ver o meu saldo e o dela. [...] Inicialmente meu plano é só poder ver o meu saldo e o dela ao mesmo tempo. De repente eu poderia integrar com o app do Prumo.»

Origem do pedido: áudio de 05/12/2026 (trechos literais da transcrição, acima) e a sessão b5d04e9e de 31/12/2026, em que ele mandou as duas
chaves da API e perguntou os próximos passos. O plano de construir já tinha sido dito a ele nesta sessão.

Sem classe: não apaga nem reescreve dado; usa conta Cloudflare pessoal que já existe, no plano grátis; as contas da Pluggy já foram
criadas por ele e pela segunda pessoa; nada é pago; ninguém de fora ganha acesso.

Notebook: sim
Motivo do notebook: repo pessoal sem agente do servidor, chaves no Doppler pessoal deste notebook e empacotamento do instalador Windows
Usa no notebook: credencial, windows, chrome
Repo: dosxnjos/prumo

## O que entregar

No Prumo, um cartão com o saldo da conta de cada pessoa e a data de cada saldo («saldo de 31/12, 00h42»), lido por um Worker da
Cloudflare que guarda as chaves. Com o módulo desligado, o app fica idêntico ao de hoje.

## Leia antes

- Hub: `C:\Dev\cerebro\projetos\prumo.md` (o hook exige).
- `roadmap/2026-12-05-estudo-open-finance-nubank.d/estudo.md`: o **adendo de 31/12** vence as seções 1, 2.1 e a Fase 0. A seção
  2.3 traz o desenho do Worker; «Fase S», os passos.
- `docs/ARMADILHAS.md`, `docs/validacao-ao-vivo.md`, `docs/empacotar-desktop.md`, `docs/modelo-de-dados.md`.
- `roadmap/2026-08-05-melhoria-app-prumo.md` § Decisões tomadas (não reabrir).

## Fatos já provados em 31/12/2026

- Doppler pessoal: `--config-dir "C:/Users/Gabriel dos Anjos/.doppler-pessoal" -p pessoal -c prd`. Nunca o corporativo.
  - Pessoa 1 (dono): `PRUMO_PLUGGY_CLIENT_ID`, `PRUMO_PLUGGY_CLIENT_SECRET`, `PRUMO_PLUGGY_ITEM_NUBANK`. Login e leitura: 200.
  - Pessoa 2: `PRUMO_PLUGGY2_CLIENT_ID`, `PRUMO_PLUGGY2_CLIENT_SECRET`. Login: 200. **Falta o itemId dela**
    (`PRUMO_PLUGGY2_ITEM_NUBANK`): sem ele não há como ler o saldo; `GET /v2/items` devolve lista vazia no acesso pessoal.
- `POST https://api.pluggy.ai/auth` → `apiKey` (2 h); `GET /accounts?itemId=` (cabeçalho `X-API-KEY`) → a conta corrente com
  `balance`; `GET /items/{id}` → `lastUpdatedAt`, `nextAutoSyncAt`, `status`, `consentExpiresAt` (veio `9999-12-31`: tratar como sem prazo).
- Tempo real não existe no grátis: `GET /accounts/{id}/balance` → `400 CONNECTOR_IS_NOT_OPEN_FINANCE`. Não chamar.
- `GET /v2/transactions?accountId=` funciona (um ano, com categoria). É da fase seguinte, não desta.
- Os dois secrets passaram pelo chat e vão ser trocados. O secret da pessoa 1 vence em 29/06/2027.

## Passos

- [ ] 0. Ver se `fetch` sai de dentro do `.msi` instalado e qual é a origem (o estudo diz `http://tauri.localhost`). Corrigir o
  comentário de `vite.config.ts` e `docs/empacotar-desktop.md`, que dizem `file://`. Não abrir nem alterar os dados reais dele.
- [ ] 1. Worker em `workers/banco/`, em TypeScript, `fetch` puro, sem SDK: N pessoas por configuração (rótulo neutro, credenciais,
  itens), `GET /saldos` normalizado, Bearer longo comparado em tempo constante, CORS só para as origens do estudo, `apiKey` em cache
  até perto de vencer. Pessoa sem itemId responde «falta ligar», e a falha de uma pessoa não derruba a outra. Testes com fixture fictícia.
- [ ] 2. Publicar na Cloudflare **pessoal** (nunca a do Grupo), no plano grátis. Procurar no Doppler pessoal um token com escopo de
  Workers; se nenhum servir, criar um de escopo mínimo no painel, e só parar se o login pedir senha. Provar: sem Bearer → 401; com
  Bearer → o saldo da pessoa 1.
- [ ] 3. No app: Configurações → módulo banco, com URL e token numa chave do aparelho, fora do backup exportado, e «testar conexão».
- [ ] 4. `ContaExterna` opcional em `DadosEspaco` (`idExterno`, `membroId`, rótulo, último saldo, `saldoEm`), sem subir o schema;
  backup antigo continua abrindo.
- [ ] 5. Cartão «saldos» por membro: data de cada saldo, último valor se estiver sem rede, estado de erro e de «falta ligar», aviso
  antes de o secret vencer. Celular primeiro. Seguir o visual do app.
- [ ] 6. Script para trocar um secret (Doppler e Worker) lendo da área de transferência, sem imprimir o valor e limpando-a no fim.
  O mesmo script grava o itemId da pessoa 2.
- [ ] 7. `npm test`, `npm run build`, `npm run lint`, revisão pelo agente `revisor-diff` (correção, regressão, segurança) e o roteiro
  de `docs/validacao-ao-vivo.md` numa porta que não seja a 5177.
- [ ] 8. Docs (README: o que sai do aparelho com o módulo ligado; ARMADILHAS), hub e diário. Gerar o `Prumo.msi` com o mesmo Pake e as
  mesmas opções, para não mudar a pasta dos dados. **Não instalar**: quem instala é ele.

## Acréscimo de 31/12/2026 (vence o que estiver acima e divergir)

Pedido do Gabriel: «se possível, já deixa esse prumo hospedado na minha cloudflare pessoal, com login via token por email»

- **itemId da pessoa 2 existe:** `PRUMO_PLUGGY2_ITEM_NUBANK` no Doppler pessoal. Testado: 200, uma conta corrente com saldo. A pessoa 2
  entra com saldo real; «falta ligar» segue só como estado do código.
- **Cartão:** o da pessoa 1 está cancelado (dito por ele). Nada a fazer nesta fase.
- [ ] 9. **Hospedar o Prumo na Cloudflare pessoal**, no plano grátis, atrás do Cloudflare Access com código por e-mail (OTP).
  - Só entram os dois e-mails de `PRUMO_ACESSO_EMAILS` (Doppler pessoal). Os e-mails nunca vão ao repo, ao md nem ao commit.
  - Preferência técnica: app e API na mesma origem (um Worker com os arquivos estáticos e `/api`), para o login valer para os dois e o
    app hospedado não precisar de URL nem token colados. O Worker confere o JWT do Access (assinatura, `aud`, emissor e e-mail), nunca
    só a presença do cabeçalho. O `.msi` continua com Bearer; a rota dele não pode abrir o app hospedado nem furar o Access.
  - Precedente que funciona nesta conta: o painel pessoal (`C:\Dev\cerebro\projetos\painel-pessoal.md`, Pages + Access, Zero Trust Free).
    Ler como ele cobre produção e previews. O endereço direto (`*.workers.dev`, `*.pages.dev`, preview) não pode ficar aberto.
  - Ordem: o Access fica de pé antes de as chaves existirem no Worker publicado.
  - Provas: sem login, a página e `/api/saldos` não respondem com dado, em todos os endereços; JWT falso → recusado; a política lista
    exatamente dois e-mails. O login com código de verdade é ação de cada pessoa.
  - Abrir bem no celular e poder ir para a tela de início (manifesto e ícone).
- **Limite a dizer na tela e no Resultado:** o app guarda os lançamentos em cada aparelho. No hospedado os dois veem os saldos, mas o que
  uma pessoa lança não aparece para a outra; para levar os dados do computador, exportar e importar o backup. A sincronização é a Fase 8
  do roadmap de 05/08 e não entra aqui.
- O hospedado é a entrega principal. O `.msi` (passo 8) vem depois dele.

## Critério de pronto

- Desligado, o app é igual ao de hoje. Ligado, mostra o saldo real da pessoa 1 com a data, e a pessoa 2 como «falta ligar» até o
  itemId existir. Sem rede, mostra o último saldo.
- O instalador novo está gerado e o md traz, em linguagem leiga, como instalar e colar o endereço e o token.

## Não fazer

- Não imprimir saldo, transação, chave, token nem itemId em log, md, commit ou aviso. Não pôr nome de pessoa no repo.
- Não pôr o secret nem a `apiKey` no app. Não importar transação nem cartão nesta fase.
- Não usar `localhost:5177`: é a origem dos dados reais.
- Não contratar nada pago. Commit por pathspec, na `master`, push por SSH.
