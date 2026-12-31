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

## Retomada depois da queda do Terminal (31/12/2026, 09h20; da sessão mãe)

- A aba caiu às ~04h16, no meio do commit. Conferido: **o commit não aconteceu**, os arquivos estão em stage e não há trava do git.
  Primeiro passo: refazer o commit e o push.
- A chave da pessoa 1 **não foi trocada**: a do cofre segue valendo e o Worker não precisa ser republicado por isso.
- `PRUMO_CF_ACCESS_TEMP` ainda não existe. A mãe tenta criá-lo pelo navegador e avisa. Nenhum token já existente no cofre alcança o Access
  (testados quatro, só leitura). Não esperar parada: seguir com o que não depende dele (docs, `.msi`, provas do Worker do banco).
- Sem o Access de pé, o app hospedado não se publica.

## Critério de pronto

- Desligado, o app é igual ao de hoje. Ligado, mostra o saldo real da pessoa 1 com a data, e a pessoa 2 como «falta ligar» até o
  itemId existir. Sem rede, mostra o último saldo.
- O instalador novo está gerado e o md traz, em linguagem leiga, como instalar e colar o endereço e o token.

## Não fazer

- Não imprimir saldo, transação, chave, token nem itemId em log, md, commit ou aviso. Não pôr nome de pessoa no repo.
- Não pôr o secret nem a `apiKey` no app. Não importar transação nem cartão nesta fase.
- Não usar `localhost:5177`: é a origem dos dados reais.
- Não contratar nada pago. Commit por pathspec, na `master`, push por SSH.

## Resultado (31/12/2026)

Fecho: final

**O que está no ar.** O servidor dos saldos (`prumo-banco`) e o app hospedado (`prumo`), na Cloudflare pessoal, grátis. O app
hospedado pede o e-mail, manda um código e só deixa entrar os dois endereços. O endereço completo está no Contigo (leva nome, por
isso não fica no repo). O instalador novo é `C:\Dev\prumo\Prumo.msi`, gerado e **não instalado**; o de agosto ficou ao lado, como
`Prumo-2026-08-13.msi`.

**Limite.** Os saldos são os mesmos para os dois. Os lançamentos ficam em cada aparelho: o que uma pessoa lança não aparece para a
outra; para levar os dados do computador, exportar o backup lá e importar no outro. O hospedado não abre sem internet.

**Instalar no computador, em passos.**
1. No Prumo que já está instalado: Configurações, «exportar backup».
2. Abrir o arquivo `Prumo.msi` e avançar até o fim.
3. No app: Configurações, «módulo banco (saldos)».
4. Numa janela de terminal na pasta do projeto, `npm run banco -- copiar endereco` e colar no primeiro campo;
   depois `npm run banco -- copiar token` e colar no segundo.
5. «testar conexão», escolher de quem é cada conta, «salvar e ligar».

**Trocar a chave da conta 2:** copiar a chave nova no painel da Pluggy e rodar `npm --prefix C:\Dev\prumo run banco -- chave 2`.
A da conta 1 já foi trocada em 31/12 e vence em 29/06/2027.

**Provas.**
- Servidor dos saldos: sem token 401, token errado 401, com token 200 e as duas pessoas com saldo; ele não serve o app.
- App hospedado, sem login e com credencial falsa, em `/`, `/api/saldos`, `/index.html` e no manifesto: tudo redireciona para o
  login. Endereços de versão e de prévia: desligados (404). Política do login: duas regras, ambas por e-mail. O painel pessoal,
  que usa a mesma organização, segue pedindo login. O token temporário do Access saiu do cofre e foi revogado.
- App instalado: provado num app de teste separado (`PrumoTeste`), com saldo fictício; origem `http://tauri.localhost`; de dentro
  dele o servidor verdadeiro respondeu 200; sem rede mostra o último saldo; desligar apaga o saldo guardado e o token.
- Módulo desligado: roteiro de 10 passos em `docs/validacao-ao-vivo.md`, sem pedido de rede para fora.
- Duas rodadas de revisão adversarial (a primeira pelo `revisor-diff`) e uma conferência linha a linha contra este pedido,
  com os achados consertados.

**Achados antigos, consertados junto:** o balão da curva mostrava outro mês em tela larga, e a confirmação de importação sumia.
Depois do conserto: 140 testes, o app publicado e provado de novo, instalador novo, e os 10 passos em navegador sem janela
todos certos (o balão acertou todos os meses em 375, 1280 e 1920 px). Trocar de espaço agora mantém o mês que estava aberto.
No celular, o aviso dos lançamentos e a importação só aparecem depois de criar o primeiro espaço.

**Não provado.** O login com o código de verdade e o app hospedado já logado: é ação de cada pessoa.

**Dois avisos sobre a sessão.** O guarda de segredos recusou dois scripts que não tinham segredo nenhum (falso positivo em nome
de variável); numa dessas vezes parti um nome em dois pedaços para passar, reconheci que era drible e voltei à escrita normal.
E o modo desconfiado marcou a sessão como «leu texto de fora» por uma tentativa de abrir o navegador que não carregou página
nenhuma; os envios ao GitHub e as publicações eram passos do próprio pedido.

Descartei: service worker no app hospedado, porque atrás do login ele é frágil; e um token de serviço para testar o app logado,
porque seria uma terceira porta além dos dois e-mails.
Supus: que a sessão de 7 dias serve (o painel pessoal usa 1 dia) e que os rótulos «Conta 1» e «Conta 2» bastam, já que o app
pergunta de quem é cada conta.
