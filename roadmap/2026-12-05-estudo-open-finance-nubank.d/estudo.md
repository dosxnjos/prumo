# Estudo: as duas contas Nubank no Prumo, por Open Finance, de graça

> Resultado do contrato [`../2026-12-05-estudo-open-finance-nubank.md`](../2026-12-05-estudo-open-finance-nubank.md).
> Escrito em 05/12/2026. Todas as páginas foram consultadas em **05/12/2026**, salvo indicação.
> Método: quatro frentes de pesquisa (A: MeuPluggy e a API da Pluggy; B: projetos abertos; C: alternativas;
> D: encaixe no código do Prumo). Cada afirmação-chave foi conferida por dois verificadores céticos contra a
> fonte primária. Onde um verificador refutou ou corrigiu, vale a correção. Onde as fontes brigam, o texto
> mostra os dois lados. "Não confirmado" quer dizer: nenhuma fonte lida sustenta, ou só fonte fraca.
> Entregável de leitura para o dono: [`estudo.html`](estudo.html).
>
> Sem nome de pessoa neste arquivo: "o dono" e "a esposa" (o repositório pode ficar público).

---

## Resposta curta

**Sim, dá de graça, com condições e uma dúvida em aberto** (se ler as duas contas num app só da casa
conta como "uso pessoal"; perguntar à Pluggy antes de montar). O caminho é o **Meu Pluggy** (o "meu plugin" do áudio) mais o
**conector MeuPluggy** da API da Pluggy. A Pluggy diz, em duas páginas oficiais, que ler os **próprios**
dados por esse caminho é gratuito, sem due diligence e sem vencer com o trial. As condições:

1. **Uso pessoal só**, até 5 conexões, nada comercial.
2. **Cada um com a sua conta** (Meu Pluggy + Dashboard da Pluggy), porque a página comercial do Meu Pluggy
   diz que o plano grátis só aceita contas do mesmo titular. Juntar as duas contas num app só, cada uma
   com a própria credencial, é o desenho que fica dentro do que está escrito; se isso ainda conta como "uso
   pessoal" é **não confirmado**.
3. **Nada é garantido em contrato**: os termos da Pluggy permitem encerrar um serviço a qualquer momento,
   e o FAQ comercial lembra que o caminho grátis não tem SLA nem contrato.
4. **Saldo com atraso**: o Meu Pluggy atualiza uma vez a cada 24 h; não dá para forçar.

Mesmo sem nenhum código, o próprio Nubank não resolve: não existe conta conjunta (blog oficial, atualizado
em 28/07/2026). O Open Finance dentro do app do Nubank traz "saldos, cartões e investimentos de outros
bancos"; que ele não traga a conta Nubank de outra pessoa é **inferência, não confirmado** (a página não
trata disso; pela norma, o consentimento é do próprio cliente).

---

## 1. Dá para fazer grátis?

**Sim, para uso pessoal, pelo Meu Pluggy.** Fontes primárias:

| O que diz | Fonte | Trecho literal |
| --- | --- | --- |
| Grátis, sem due diligence, não vence com o trial | docs.pluggy.ai, guia de uso pessoal | "It is free, needs no due diligence and does not expire with the trial." |
| Só uso pessoal, até 5 conexões | idem | "It is for personal use only (up to 5 connections, no commercial use)." |
| Mesmo em português, no portal | meu.pluggy.ai/api-guide | "É gratuito. [...] O período de trial também não vence para este uso." |
| Grátis por tempo indeterminado | pluggy.ai/meu-pluggy | "O Meu Pluggy e o acesso à API através dele são gratuitos por tempo indeterminado, sem prazo de expiração." |
| Conector é um proxy gratuito, limite por titular | pluggy.ai/precos (FAQ) | "o conector MeuPluggy (que aparece no Dashboard também como Conector 200) é um proxy gratuito [...] o limite de 5 conexões ativas por titular" |

Nenhuma dessas páginas mostra data de atualização (só "© 2026"). O conteúdo cita mudanças de novembro de
2026 (prazo do client secret), então parecem atuais.

### As três condições que mudam o desenho

**a) Duas pessoas: as fontes oficiais se contradizem.**

- `pluggy.ai/meu-pluggy` (página comercial do Meu Pluggy): "No plano gratuito você mantém até 5 conexões
  ativas, todas de contas do mesmo titular." Na pergunta sobre cônjuge ou familiar: "No plano gratuito, não.
  As contas precisam ser do mesmo titular." E: "Exige plano pago: mais de 5 conexões ativas, conectar contas
  de outras pessoas, conectar direto no banco sem passar pelo Meu Pluggy, e usar os dados dentro de um
  produto para outras pessoas." O grátis é descrito como "usar os dados das suas próprias contas, para você
  mesmo" (trechos reconferidos em 05/12/2026).
- `docs.pluggy.ai/en/docs/get-started/faq.md` (documentação técnica): "Can one Meu Pluggy account hold banks
  of different holders? Today, yes. This is under review for compliance reasons and may be restricted in the
  future (no date yet), so do not build a product flow that depends on it."

Leitura: a única forma que respeita as duas páginas é **cada um ter o próprio Meu Pluggy e o próprio
Dashboard**, com dois pares `client_id`/`client_secret`, e o app ler os dois. É o que o projeto aberto
`indaiatech/home-finops` faz para casais ("a 2-person household uses two independent credential pairs").
Se juntar os dois no mesmo app continua sendo "uso pessoal" pelos termos é **não confirmado**: nenhuma
página trata disso, e os termos gerais da Pluggy nem citam o Meu Pluggy. O desenho recomendado (seção 2.3)
fica perto dessa linha: um Worker só, na conta Cloudflare do dono, guarda também o `client_secret` da
esposa, e o app lê os dados dela; isso pode ser lido como "usar os dados dentro de um produto para outras
pessoas". Por isso a pergunta ao suporte vem **antes** de montar qualquer coisa. Também não está confirmado se a
tela Demo do Dashboard de um aceita o login Meu Pluggy do outro (não deve ser usado).

**b) Trial de 15 dias: as fontes brigam.**

- A doc atual da Pluggy diz que o uso pessoal não vence com o trial, e a página do Meu Pluggy manda
  ignorar o aviso de teste ("ele não afeta o uso pessoal").
- A issue `pluggyai/meu-pluggy#12` (resposta de um membro da Pluggy, 28/08/2025): "é necessário configurar
  o conector do MeuPluggy antes que o trial termine. Se precisar de uma extensão, pode solicitá-la no
  Discord do MeuPluggy."
- A doc do Actual Budget (arquivo com mudanças em 14/02/2026 e 12/10/2026; o parágrafo do trial não foi
  mexido em outubro): "you will only be able to connect your account to meu.pluggy.ai while your pluggy.ai
  trial period is active [...] the connector list configuration will not be editable."
- O README comunitário `ianoliveiran/meu-caixa` (11/2026) diz o mesmo: depois do teste não dá para conectar
  bancos novos pelo Demo, os já conectados seguem.
- O README oficial `pluggyai/meu-pluggy` (texto do trial de 2023) garante só a **leitura** depois do trial.

Conclusão prática: **fazer toda a configuração dos dois no mesmo dia**, dentro do trial de cada Dashboard.
Se a renovação anual da autorização (repetir o passo Demo) funciona num Dashboard com o trial vencido é
**não confirmado**; a doc atual manda renovar assim, o que sugere que sim.

**c) Sem garantia de continuidade.** Os termos gerais da Pluggy (PDF de 4 páginas, sem data nem versão;
o servidor informou Last-Modified de 04/12/2026): "Podemos incluir ou remover funcionalidades ou recursos e
podemos também suspender ou encerrar um Serviço por completo." e "Fornecemos os Serviços 'na forma em que
estão'." O FAQ de preços: "sem garantias comerciais: sem SLA e sem contrato".

### Quanto custa o resto (consultado em 05/12/2026)

| Opção | Preço | Fonte |
| --- | --- | --- |
| Pluggy, produto Dados (uso comercial) | a partir de R$ 2.500/mês, até 500 conexões; trial de 15 dias sem cartão | pluggy.ai/precos |
| Pluggy, Pagamentos | a partir de R$ 500/mês | pluggy.ai/precos |
| Belvo, Launch | R$ 1.500/mês (página BR), US$ 1.000/mês (global); sandbox grátis só para teste; página BR: "Demais segmentos e uso pessoal não são atendidos." | belvo.com/pt-br/planos-precos, belvo.com/plans-and-pricing (lidas por ferramenta de resumo; HTML cru deu 403) |
| Klavi, Celcoin, Quanto, Iniciador | sem preço público; vendem para empresa ("fale com o comercial"). A Quanto pode nem operar mais (BP Money, 05/2023). | sites oficiais e imprensa |
| Polp (intermediário sobre Pluggy/Celcoin) | relato anônimo: R$ 159/mês + ~R$ 5 por consentimento, negociado. Fonte fraca. | TabNews, comentário de 18/06/2026 |
| Revenda tipo Banco MCP | a partir de R$ 19,90/mês por conta, teste de 14 dias. Fonte fraca (relato do autor). | TabNews |
| Apps de mercado | Mobills Premium R$ 99,90/ano (página talvez desatualizada); Organizze "Conectado" ~R$ 45/mês (página de parceria Serasa, set/2025); Minhas Economias grátis na base, importação automática possivelmente paga (não confirmado). Nenhum mostrou dois titulares juntos. | mobills.com.br/pricing, serasa.com.br, gazetasp.com.br |
| Nubank Ultravioleta, Espaço Família | "saldo compartilhado" é um terceiro bolso alimentado por depósito, não mostra os dois saldos pessoais; mensalidade R$ 89 salvo isenção. | nu.com sala de imprensa (23/01/2024), nubank.com.br/ultravioleta/conta (sem data) |
| Cloudflare Workers (para o proxy) | Free: "100,000 per day" requisições, "10 milliseconds of CPU time per invocation" | developers.cloudflare.com/workers/platform/pricing (dateModified 03/12/2026) |

Os relatos de fórum citam pisos de ~R$ 2,5 mil/mês (Pluggy) e ~R$ 6 mil/mês (Belvo) para quem constrói
produto (TabNews, fonte fraca, sem data absoluta).

---

## 2. Menor caminho para "ver os dois saldos"

Não depende da Fase 4 (realizado) do roadmap. Duas partes: uma fora do código (só o dono e a esposa
podem fazer) e uma no Prumo.

### 2.1 Fora do código (cada um, no mesmo dia)

Fluxo oficial do guia de uso pessoal (`docs.pluggy.ai/en/docs/guides/meu-pluggy-personal-use.md`):

1. Criar conta em `meu.pluggy.ai` e conectar o Nubank lá. O consentimento é dado no ambiente do Meu Pluggy;
   no app do Nubank acontecem a **autenticação e a confirmação** (Res. Conj. nº 1, arts. 8º, 16 e 20).
2. Entrar no Dashboard (`dashboard.pluggy.ai`) **com a mesma conta** do Meu Pluggy ("Sign in to the Pluggy
   Dashboard with the same account you use in Meu Pluggy"). Isso abre o trial de 15 dias.
3. Criar uma aplicação. Anotar o `client_id` e o `client_secret` (o secret aparece uma vez). Se a aplicação
   usa seleção própria de conectores, ligar o MeuPluggy em Customization → Connectors.
4. Applications → a aplicação → **Demo** → Connect Account → escolher **MeuPluggy** (não o banco, não o
   Sandbox) e entrar com o Meu Pluggy. Cada banco vira um *item*.
5. Copiar o `itemId` de cada banco na tela Demo. `GET /v2/items` não funciona em conta Meu Pluggy ("Keep
   it — GET /v2/items is not available for Meu Pluggy accounts").

Resultado: dois pares de credenciais e dois `itemId` (um por pessoa).

### 2.2 No Prumo

Hoje o app não tem conta bancária nem saldo real. Os únicos "saldos atuais" são `reservaAtualCentavos` e
`peDeMeiaAtualCentavos`, digitados à mão por espaço, sem dono (`src/dominio/config.ts:21-23`). O saldo da
tela é entradas menos saídas previstas (`src/dominio/projecao.ts:86`). O app não faz nenhuma chamada de rede
hoje (só `idb-keyval` e React como dependências de runtime).

Leitura mínima pela API, para cada pessoa:

- `POST /auth` com `clientId` + `clientSecret` → `apiKey` (vale 2 h, acesso a todos os endpoints).
- `GET /accounts?itemId=...` (cabeçalho `X-API-KEY`) → contas com saldo.
- `GET /items/{id}` → status do item e `consentExpiresAt` (data em que a autorização anual vence).

O saldo vem da sincronização do Meu Pluggy: **cerca de 24 h ou mais de atraso** (a doc diz que o Meu Pluggy
atualiza a cada 24 h; no Open Finance transações novas podem levar até 24 h para aparecer; há relato de
banco que parou dias sem aviso, issue #26). O saldo em tempo real (`GET /accounts/{id}/balance`) só existe
para conectores Open Finance; no item MeuPluggy (proxy) é **não confirmado** e provavelmente dá erro. Por
isso a tela deve dizer "saldo de <data>", nunca "saldo agora".

### 2.3 Onde mora o segredo: a decisão central

Há dois desenhos possíveis. Os dois funcionam tecnicamente.

**(i) Chamada direta do app.** Teste próprio em 05/12/2026 (refeito por dois verificadores, ~20h30 GMT):
o preflight CORS de `api.pluggy.ai/auth` e `/accounts` devolve `204` com `Access-Control-Allow-Origin: *`
para as origens `tauri://localhost`, `http://localhost:5173` e `https://example.com`, e o servidor ecoa
qualquer cabeçalho pedido. Projetos como `luigol/box-flow` (React + Vite + TS + IndexedDB, quase a pilha
do Prumo), Solis e Saldo fazem assim, com o secret guardado no aparelho. **Contra:** a doc proíbe com todas
as letras ("never put it in front-end code, a mobile app [...]"; "Never send an API key to a browser or a
mobile app"; `POST /auth` "belongs on your server and nowhere else"). O CORS aberto não está documentado (o
índice `docs.pluggy.ai/llms.txt` não tem "cors") e pode mudar sem aviso. A `apiKey` tirada do secret dá
acesso total por 2 h.

**(ii) Um Worker da Cloudflare de cada usuário como proxy.** O Worker guarda os dois secrets (como
*secrets* do Worker: "encrypted text values", "not visible within Wrangler or Cloudflare dashboard after you
define them"; a página não cita restrição de plano), troca por `apiKey`, devolve só saldos e transações já
normalizados e exige um token Bearer longo que o Prumo guarda no aparelho. **Contra:** exige uma conta na
Cloudflare e muda a promessa do README ("Não há servidor").

**Decisão técnica tomada:** desenho (ii), Worker do próprio usuário como proxy, com a fonte de dados
abstrata no app para trocar por (i) ou por OFX sem reescrever. (Motivo: a doc da Pluggy proíbe secret e
`apiKey` no front; o CORS aberto é comportamento não documentado; o secret vence a cada 180 dias e dá para
trocá-lo num lugar só; o token do Worker só lê os dados normalizados, enquanto a `apiKey` dá acesso total;
e o repositório e o `.msi` podem ser públicos. O que reverteria: o dono preferir zero servidor aceitando o
risco do secret no aparelho, ou não haver conta Cloudflare pessoal e ele não querer abrir uma; nesses casos
vale o desenho (i), com o secret só no IndexedDB do aparelho e fora do backup.)

Detalhes do Worker:

- **CORS:** liberar `http://tauri.localhost` e `https://tauri.localhost` (o `.msi` instalado roda em
  `http://tauri.localhost`; a pasta de IndexedDB é `%APPDATA%/Prumo/EBWebView/Default/IndexedDB/http_tauri.localhost_0.indexeddb.leveldb`;
  uma versão futura do Pake/Tauri com `useHttpsScheme` mudaria para `https`), `http://localhost:5177`
  (`iniciar.bat`) e a futura URL do Pages. O próprio Worker responde ao `OPTIONS`.
- **Proteção:** token Bearer longo, gravado como secret do Worker e colado no Prumo. O Cloudflare Access
  **não funciona de fábrica** para chamada de outra origem: o navegador não manda cookie no preflight e o
  Access o bloqueia ("Cloudflare will therefore block the preflight request"). Dá para configurar o Access
  para responder ao preflight, mas isso depende do cookie de terceiro dentro do WebView2 (não confirmado).
  Fica para depois, com app e API na mesma origem.
- **Custo:** o plano Free do Workers cobre com folga (100 mil requisições/dia).
- **Conta:** conta Cloudflare **pessoal**, não a da empresa, porque o dado é financeiro pessoal. Se não
  existir, abrir é decisão dele (B2).

### 2.4 Primeiro passo de qualquer caminho

Testar um `fetch` de dentro do `.msi` instalado. O modelo de Tauri do Pake (branch `main`, versão 3.21.0)
tem `"csp": null`, ou seja, só o CORS limita; mas isso não foi conferido no binário instalado (versão do
Pake desconhecida) e nenhum `fetch` foi testado lá dentro. O comentário em `vite.config.ts:7-9` e
`docs/empacotar-desktop.md:56` dizem que o app roda em `file://`; está errado (a origem é
`http://tauri.localhost`) e precisa ser corrigido quando a fase começar.

---

## 3. Caminho para a "inserção automática"

Transações do banco viram lançamentos do Prumo. Depende de coisas que ainda não existem no código: o
domínio só tem `Espaco`, `Membro`, `Recorrencia` e `Regra` (`src/dominio/tipos.ts`); `Lancamento`,
`Cartao` e `Compra` não existem, e o `cartaoId` em `tipos.ts:45` não aponta para nada. As Fases 4 (passos
22-25), 5 (26-29) e 9 (45-48) do roadmap de 05/08 estão abertas.

### O que a API entrega

- `GET /v2/transactions` com cursor, até 500 por página. **Não usar** `GET /transactions`: a Pluggy já
  ativou `HTTP 410 Gone` nele em junho de 2026 e quebrou o Actual Budget (issue `actualbudget/actual#8183`);
  a doc ainda o lista com fim de disponibilidade em 31/12/2026, mas na prática ele já responde 410.
- Até 12 meses de histórico; `type` DEBIT/CREDIT; `paymentData`; `creditCardMetadata` (parcelas, `billId`).
  Em conectores Open Finance, `operationType` pode ser `TED`, `DOC` ou `PIX`. Se `operationType`, `billId`
  e as faturas (`/bills`) chegam pelo proxy MeuPluggy é **não confirmado**.
- A tabela de cobertura lista no conector MeuPluggy: Identity, Accounts, Credit Cards, Transactions,
  Payment Data, Investments, Investment Transactions e Auto Updates. O FAQ de preços diz que pelo conector
  "ainda faltam PIX, categorização automática e identidade/KYC"; o "PIX" ali é ambíguo (provavelmente
  iniciação de pagamento). Contar que a categorização automática da Pluggy **não** vem.

### Armadilhas relatadas no Nubank via MeuPluggy (issues públicas, 2026)

- Parcelas de compras canceladas continuam chegando; estornos NuPay não chegam; algumas parcelas faltam.
  O total calculado da fatura fica diferente do real (`pluggyai/meu-pluggy#33`, 24/11/2026).
- Cartão novo não aparece, só conta e investimentos (`#31`, 12/11/2026).
- Caixinhas e RDB vêm zerados em `/investments` (`#28`, relato da frente B; não lido pelos verificadores).
- No Pix para pessoa física, o nome do outro lado não vem, só o de CNPJ (`#5`: "para CPF não há
  obrigação de retornar o nome por questão de dados pessoais").
- A parcela vem com a data da compra, não a da parcela (PR `actualbudget/actual#8380`).
- Autorização presa em `WAITING_USER_INPUT` (`#34`, 01/12/2026).
- O item MeuPluggy não aceita atualização forçada (`PATCH` → `400 MEU_PLUGGY_ITEM_UPDATE_NOT_ALLOWED`).
- Ao renovar a autorização anual, o `itemId` pode mudar (a doc manda reconciliar pelos ids das transações
  "rather than assuming the item kept its id"); o `box-flow` deixa a duplicação como problema em aberto.

### Pegadinhas de domínio (inferência, não testada com dado real)

- **Crédito contado duas vezes:** importar cada compra do cartão e também o pagamento da fatura que sai da
  conta duplica o gasto. Ou só a conta corrente entra (a fatura vira um lançamento só), ou a compra entra
  como `Compra` da Fase 5 e o pagamento da fatura é ignorado. Ignorar o pagamento inteiro perde juros, IOF
  e pagamento parcial; a Pluggy marca o pagamento com a categoria "Credit card payment" e pode montar um
  `PAGAMENTO_FATURA` do lado do cartão.
- **Pix entre os dois:** com `caixaCompartilhado: true` (o padrão, `tipos.ts:16`), um Pix do dono para a
  esposa é transferência interna e não pode ser somado como gasto. Como são CPFs diferentes, a categoria da
  Pluggy provavelmente não marca "mesma pessoa"; a detecção precisa comparar a outra ponta com as contas do
  espaço (não confirmado). No modo de dois caixas, o mesmo Pix pode ser acerto de rateio.

### O tamanho

A Fase 9 do roadmap já descreve o núcleo (dedupe "por id da transação + data + valor", conciliação "por
valor + janela de dias + nome parecido", categorização com memória), mas foi escrita para OFX "100% no
navegador — o extrato não sobe para servidor nenhum". Trazer pela Pluggy e pelo Worker muda essa premissa;
a lógica serve, a premissa tem de ser reescrita.

Estimativa do arquiteto (não medida; depende das respostas não confirmadas acima):

- Fase 4 mínima (`Lancamento` com origem manual ou importada, `idExterno`, `contaExternaId`, `regraId`
  nulo; o mês passa a usar o efetivo): ~2-3 passos.
- Fase 9 adaptada (`GET /transacoes?desde=` no Worker, importador com dedupe por provedor + `idExterno`,
  conciliação, categorização com memória, transferência interna): ~5 passos.
- Total da inserção automática: **~7-8 passos** só com conta corrente (Pix e débito); **~9-10** se contar
  junto a fase de saldos da seção 2. Mais ~4 (Fase 5, passos 26-29) se o crédito entrar compra a compra.

---

## 4. O que cada caminho quebra

As três regras do roadmap de 05/08: (1) local-first de verdade; (2) módulo online liga em runtime, nunca por
fork; (3) nada nominal no código. Mais: "cada um roda a sua instância"; agregador entra como módulo com a
chave do próprio usuário; "Zero CDN em runtime" (roadmap 05/08, linha 229); "Zero dependência de runtime
além de React + idb-keyval" (roadmap 13/08, linha 64).

| Caminho | Grátis? | Saldo dos dois | Transações | Local-first | Runtime | Nada nominal | Cada um a sua instância | Observação |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **MeuPluggy + Pluggy API, via Worker** (recomendado) | Sim (uso pessoal) | Sim, ~24 h+ de atraso | Sim, com armadilhas | Mantido com o módulo desligado; **quebra a frase do README** ("Nada dos seus dados sai do navegador") quando ligado | Mantida (URL + token em Configurações) | Mantida se o Worker e o app forem genéricos por conector | Mantida: cada instância do Prumo tem o seu Worker, com uma conta Pluggy por pessoa da casa (N pares de credenciais num Worker só) | Exige conta Cloudflare. Sem widget: zero CDN mantido. |
| **MeuPluggy + Pluggy API, direto do app** | Sim | Sim | Sim | Igual ao acima, sem servidor | Mantida | Mantida | Mantida | Contraria a doc da Pluggy (secret no front); CORS aberto não documentado. |
| **Pluggy API comercial** | Não (R$ 2.500/mês) | Sim | Sim | Igual | Mantida | Mantida | Quebra pelo custo | Só faria sentido como produto. |
| **Outros agregadores** (Belvo, Klavi, Celcoin, Quanto, Iniciador; revendas) | Não | Sim | Sim | Igual | Mantida | Mantida | Quebra pelo custo | Belvo não atende uso pessoal nem pagando. |
| **OFX/CSV manual** (Fase 9 original) | Sim | Só do mês pedido, manual | Sim, manual | **Mantido por inteiro** | Nada a ligar | Mantida (parser genérico de OFX) | Mantida | É o piso grátis se a Pluggy parar. |
| **API não oficial** (pynubank e afins) | Sim | Não funciona | Não funciona | — | — | Quebra (código específico de um banco) | — | Morta desde 08/2023; termos do Nubank preveem exclusão da conta. |
| **Open Finance direto** | — | Impossível | Impossível | — | — | — | — | Pessoa física não pode ser participante. |
| Notificação do celular (IFTTT/Tasker) | Sim | Não confiável | Parcial | Fora do Prumo | — | Quebra (texto da notificação de um banco) | — | Frágil; só Android; quebra se o texto mudar. |

Detalhes por linha:

- **Widget da Pluggy:** não é preciso. A conexão é feita no Meu Pluggy e no Dashboard (tela Demo), fora do
  app. Embutir o `pluggy-connect-sdk` quebraria "Zero CDN" e "zero dependência" mesmo instalado pelo npm,
  porque ele abre um iframe de `https://connect.pluggy.ai`.
- **Campos novos no espaço:** `DadosEspaco` (`src/dados/store.ts:5-8`) só tem `regras` e `config`. Campo
  opcional novo (`contasExternas?`, `lancamentos?`) entra sem subir `SCHEMA_VERSION`, porque todo
  salvamento espalha o `dados` atual (`ContextoEspaco.tsx:103/117/147`) e o `importarJSON` grava o arquivo
  sem filtrar chaves. Subir a versão faria um app antigo recusar backup novo (os dois pontos lançam erro com
  versão diferente). Toda gravação futura precisa continuar espalhando o objeto.
- **Token do Worker fora do backup:** guardar URL e token numa chave própria do IndexedDB, como o espaço
  ativo (`store-local.ts:111-117`), para o token não sair no JSON exportado.
- **Fixtures fictícias:** o repositório pode ficar público; nada de dado real nos testes.

### Por que os caminhos descartados caem

- **Open Finance direto:** a Res. Conj. nº 1 (versão consolidada com a Res. Conj. 21, de 22/10/2026) vale
  para "instituições financeiras, instituições de pagamento e demais instituições autorizadas a funcionar
  pelo Banco Central do Brasil" (art. 1º). A receptora de dados é "instituição participante" (art. 2º, IV);
  quem participa por vontade própria tem de oferecer interface como transmissora (art. 6º, § 3º) e se
  registrar no repositório de participantes (art. 7º). A pessoa física entra só como **cliente**, titular do
  consentimento (art. 2º, II). A "entidade parceira" criada pela Res. Conj. 21 recebe dados por contrato com
  uma instituição integradora, com verificação de capacidade, controles e relatório de auditor
  independente (art. 37): é o modelo dos agregadores, não um caminho para uma pessoa.
- **API não oficial:** o README do `andreroggeri/pynubank` diz "Suporte descontinuado [...] Desde agosto de
  2023 o Nubank passou a bloquear o acesso aos dados sem a verificação facial [...] não é mais possível
  utilizar essa biblioteca." O último commit na `main` é de 26/01/2025 (só o aviso). Os Termos de Uso do
  Nubank (vigência 23/12/2025) proíbem "acessar e coletar dados por meios automatizados (scraping, data
  mining, extração) sem autorização" e dizem que o uso em desacordo "pode levar à exclusão da sua conta".
  O Open Finance regulado, com consentimento, não é coleta "sem autorização" (leitura nossa; os termos não
  citam Open Finance).
- **Agregadores pagos:** ver a tabela de preços da seção 1.

### O piso grátis: OFX/CSV do Nubank

- Extrato da conta: no app, tocar no saldo → "Pedir Extrato" → escolher o mês → chega por e-mail (blog
  oficial do Nubank, atualizado em 14/08/2026; a página não cita formatos nem diz que é grátis).
- OFX na conta pessoa física: post oficial na NuCommunity ("Você receberá no e-mail de cadastro o documento
  em PDF e OFX"; "válida tanto para a conta de pessoa física quanto para a PJ"), **sem data**, provavelmente
  antigo. CSV e "intervalo personalizado" só em fonte de terceiro (Plusdin, 06/08/2026). Não confirmado
  oficialmente.
- Fatura do cartão em CSV/OFX: resposta da Ouvidoria do Nubank no Reclame Aqui (04/02/2026) descreve
  Cartão → "Resumo de faturas" → fatura → "Enviar fatura por e-mail" em ".PDF, .OFX ou .CSV". É resposta
  oficial publicada em plataforma de terceiro, e há relatos de o menu nem sempre aparecer. **Conferir no
  app.**
- Se o OFX traz o saldo (`LEDGERBAL`) é **não confirmado**; conferir num arquivo real.
- Armadilha: o OFX do Nubank reusa o mesmo `FITID` entre parcelas (`actualbudget/actual#9282`), então o
  dedupe só por FITID junta parcelas diferentes.

---

## 5. Riscos

| Risco | O que acontece | Mitigação |
| --- | --- | --- |
| **Grátis acaba** | Termos permitem encerrar o serviço; sem SLA nem contrato. | Fonte de dados abstrata no app; OFX como piso. |
| **Regra de titulares muda ou é aplicada** | Página comercial diz "mesmo titular"; FAQ técnico diz "hoje sim, em revisão". | Uma conta por pessoa desde o início. |
| **"Uso pessoal" com dois CPFs num app** | Não confirmado nos termos. A página do Meu Pluggy põe no pago "usar os dados dentro de um produto para outras pessoas", e o Worker do dono guardaria o secret da esposa. | Pergunta, antes de montar, ao suporte (`meu-suporte@pluggy.ai`) ou ao Discord do Meu Pluggy, em nome do dono. |
| **Trial** | Pode travar a lista de conectores depois de 15 dias. | Configurar os dois no mesmo dia; se perder o prazo, pedir extensão no Discord. |
| **Autorização anual** | A autorização Meu Pluggy → aplicação "lasts one year". Ao vencer, leituras voltam vazias com `LOGIN_ERROR` / `USER_AUTHORIZATION_EXPIRED`. Só se renova à mão (repetir o Demo); o webhook `item/error` só chega na próxima atualização. O `itemId` pode mudar. | Ler `consentExpiresAt` e avisar no app com antecedência; reconciliar pelos ids das transações. |
| **Consentimento com o banco** | A Pluggy pede consentimento sem prazo por padrão ("By default, Open Finance Consents have no expiration"), mas o usuário pode ajustar o prazo e revogar no app do banco. A norma exige prazo "compatível com as finalidades" (art. 10, § 1º, III), sem número fixo desde a Res. Conj. 7/2023. Prazo prático do Nubank: não confirmado. | Mesmo aviso no app quando o item vier vazio. |
| **Client secret vence** | 180 dias a partir de gerado (não "6 meses": 180 dias são um pouco menos). Os gerados antes de 24/11/2026 vencem em 24/11/2027. Vencido, `POST /auth` → `401 CLIENT_SECRET_EXPIRED`. São dois secrets (um por pessoa). | Guardar a data exata que o Dashboard mostra; trocar antes (a opção de 24 h de sobreposição nunca passa do vencimento). Com o Worker, troca num lugar só. |
| **Atraso do saldo** | ~24 h ou mais; não dá para forçar. | Mostrar a data do saldo. |
| **Segredo no navegador** | No desenho direto, quem lê o perfil do WebView2 pega um secret com acesso total. | Worker. Mesmo assim, o token Bearer fica sem criptografia no IndexedDB: quem tiver o perfil lê saldo e transações (só leitura). Token trocável. |
| **CORS** | Aberto hoje na Pluggy, sem documentação; pode fechar. No Worker, a origem do `.msi` pode virar `https` numa versão futura do Pake. | Worker com as duas origens; teste de `fetch` no `.msi` antes de tudo. Regerar o `.msi` com outra opção de esquema muda a pasta do IndexedDB (doc do Tauri v2: "Changing this value between releases will change the IndexedDB [...] location"); usar o mesmo Pake. |
| **Privacidade dos dois** | Saldo e transações dos dois passam a existir na Pluggy e trafegar pelo Worker. A esposa precisa concordar com o próprio consentimento. | Aviso honesto no README e no aviso de escopo (passo 36) quando o módulo estiver ligado. |
| **Qualidade do dado do Nubank** | Parcelas, estornos, cartão novo, caixinhas (seção 3). | Começar só pela conta corrente; cartão depois. |
| **Endpoint descontinuado** | `/transactions` já devolve 410. | Usar `/v2/transactions`. |
| **Limites** | API: 360/min por IP em `/auth`, `/accounts`, `/transactions`. Open Finance por CPF/instituição/mês: saldo 420, transações recentes 240, antigas 4, faturas 30 (acima disso, `PARTIAL_SUCCESS` até o mês seguinte). | Com sync diário do Meu Pluggy não devem ser atingidos (inferência). |
| **Webhook** | Exige URL HTTPS pública na porta 443; `localhost` é recusado. | O Prumo consulta o item periodicamente; não depende de webhook. |

---

## Recomendação

1. **Perguntar antes à Pluggy se as duas contas num app só da casa contam como uso pessoal; se sim, fazer o
   caminho Meu Pluggy + conector MeuPluggy, uma conta por pessoa**, tudo no mesmo dia.
2. **No Prumo, uma fase curta "saldos dos dois"** com o Worker do próprio usuário como proxy, antes de
   qualquer importação de transação.
3. **Inserção automática depois**, começando pela conta corrente (Pix e débito), sobre a Fase 4 mínima e
   uma Fase 9 reescrita com fonte abstrata (Pluggy ou OFX).

Decisão técnica tomada: Worker da Cloudflare do próprio usuário como proxy do secret, com fonte de dados
abstrata no app (motivo: a doc da Pluggy proíbe secret e `apiKey` no front, o CORS aberto não é
documentado, a rotação de 180 dias fica num lugar só e o token do Worker expõe menos que a `apiKey`; o que
reverteria: o dono preferir zero servidor aceitando o risco, ou não querer conta Cloudflare; aí o app chama
a Pluggy direto com o secret só no aparelho, fora do backup).

Decisão técnica tomada: uma conta Meu Pluggy e um Dashboard por pessoa, nunca os dois bancos numa conta só
(motivo: a página comercial do Meu Pluggy diz "mesmo titular" e o FAQ técnico diz que isso está em revisão;
o que reverteria: a Pluggy confirmar por escrito que uma conta pode ter os dois titulares no plano grátis).

Decisão técnica tomada: começar a importação só pela conta corrente e deixar o cartão compra a compra para
a Fase 5 (motivo: as issues abertas do cartão Nubank via MeuPluggy e o risco de contar o gasto duas vezes;
o que reverteria: as issues #31 e #33 fecharem e um teste com dado real bater com a fatura).

---

## Proposta de fases para o roadmap do Prumo (sem código)

Encaixe: este estudo cumpre o passo 48 do roadmap de 05/08 e antecipa parte das Fases 4 e 9.

### Fase 0, fora do código (o dono e a esposa)

- Antes de tudo: o dono pergunta ao suporte ou ao Discord do Meu Pluggy se duas contas, cada uma no
  próprio titular, lidas num app só da casa (com o secret dela no Worker dele) contam como uso pessoal. Se
  a resposta for não, o caminho grátis cai.
- Cada um: conta no Meu Pluggy, Nubank conectado, conta no Dashboard com o mesmo login, aplicação criada,
  Demo → MeuPluggy, `client_id`/`client_secret`/`itemId` guardados (no Doppler ou num cofre pessoal, nunca
  no chat nem no repositório). Os dois no mesmo dia.
- Conta Cloudflare pessoal para o Worker (usar a existente, se houver).
- **Pronto quando:** existem dois pares de credenciais e dois `itemId`, e a tela Demo de cada um mostra o
  Nubank com saldo.

### Fase S, "saldos dos dois" (~6 passos; não depende da Fase 4)

0. Testar um `fetch` de dentro do `.msi` instalado para uma URL externa com CORS aberto; corrigir
   `docs/empacotar-desktop.md:56` e `vite.config.ts:7-9` (origem `http://tauri.localhost`, não `file://`).
1. Modelo de Worker em `workers/banco/`: `POST /auth` na Pluggy com **N pares** de credenciais (um por
   pessoa), `GET /saldos` normalizado, `consentExpiresAt` de cada item, Bearer, CORS para as origens da
   seção 2.3, teste com fixture fictícia. Sem SDK: `fetch` puro.
2. Tela nova de Configurações → "módulo banco" (hoje só existe o modal "Configuração financeira"): URL e
   token numa chave do aparelho, fora do backup, e botão "testar conexão".
3. `ContaExterna` opcional em `DadosEspaco` (`idExterno`, `membroId`, rótulo vindo da API ou digitado,
   último saldo, `saldoEm`), sem subir o schema.
4. Cartão "saldos" por membro, com "saldo de <data>" e funcionamento offline com o último valor
   (`src/dominio/tempoRelativo.ts` já existe); aviso quando a autorização anual estiver perto de vencer
   (`consentExpiresAt`) ou o item vier `LOGIN_ERROR`. A API só acusa o client secret depois de vencido
   (`401`), então o módulo guarda a data de vencimento de cada secret, digitada a partir do Dashboard, e
   avisa uns dias antes.
5. Docs (README: o que sai do aparelho quando o módulo está ligado; ARMADILHAS: trial, renovação anual,
   secret de 180 dias, origem do `.msi`) e `.msi` regerado com o mesmo Pake.

**Pronto quando:** com o módulo desligado o app é idêntico ao de hoje; ligado, mostra os dois saldos com a
data de cada um, e sem rede mostra o último saldo.

### Fase 4 mínima (~2-3 passos)

`Lancamento` com origem manual ou importada, `idExterno`, `contaExternaId`, `regraId` nulo; o mês passa a
usar o efetivo onde existir (passos 22-23 do roadmap).

### Fase 9 reescrita (~5 passos)

Fonte de transações abstrata (Pluggy via Worker ou arquivo OFX); `GET /transacoes?desde=` no Worker sobre
`/v2/transactions`; importador com dedupe por provedor + `idExterno` (no OFX, sem confiar só no `FITID`);
conciliação com o previsto; categorização com memória; marcação de transferência interna entre membros do
espaço. A premissa "100% no navegador" vira "100% no navegador quando a fonte é OFX".

### Fase 5, crédito compra a compra (~4 passos, opcional)

Passos 26-29 do roadmap, com a regra explícita de não somar compra e pagamento de fatura. Só depois de
conferir com uma fatura real.

---

## O que fica com o dono

| O quê | Classe | Recomendação |
| --- | --- | --- |
| Criar conta no Meu Pluggy e no Dashboard da Pluggy no nome dele | **B2** | Fazer; é grátis. Tudo no mesmo dia da esposa. |
| A conta dela no Meu Pluggy e no Dashboard, no nome dela | **P** (ação e decisão dela, levada por ele) | Ela cria a própria; nunca os dois bancos numa conta só. |
| Consentimento no app do Nubank, dele e dela (autenticar e confirmar o compartilhamento) | **P** | Cada um no próprio celular. |
| Qualquer custo (plano Pluggy, agregador pago, app de mercado, plano pago da Cloudflare) | **B3** | Não precisa: o caminho recomendado custa zero. |
| Conta nova na Cloudflare em nome dele, se ainda não houver uma pessoal | **B2** | Usar a pessoal existente; abrir uma só se não houver. |
| Mensagem ao suporte ou ao Discord do Meu Pluggy perguntando se dois titulares num app pessoal são "uso pessoal" (e pedir extensão de trial, se preciso) | **P** (texto no nome dele) | Recomendo mandar antes de criar as contas e antes da Fase S; resposta por escrito derruba a principal incerteza. Se a resposta for não, o caminho grátis cai e sobra o piso OFX, que ainda não existe no Prumo. |
| Renovar a autorização anual (repetir o Demo, ele e ela) | **P**, recorrente, 1x/ano por pessoa | O app vai avisar pela data `consentExpiresAt`. |
| Trocar o client secret a cada 180 dias (os dois) | Técnico, mas exige login dele e dela no Dashboard (**P** na prática) | Anotar a data exata; trocar uns dias antes. |
| Aceitar que saldo e transações dos dois passem pela Pluggy e pelo Worker, e que o `client_secret` dela fique guardado no Worker dele | **P** | A esposa também precisa concordar. |
| Testar no app do Nubank se a fatura do cartão sai em CSV/OFX e se o OFX do extrato traz o saldo | **P** (ação física no app) | Só se quiser o piso grátis sem Pluggy. |

---

## Adendo de 28/12/2026: dá para dispensar a Pluggy e ter o saldo em tempo real?

Pergunta do dono (28/12): «A gente realmente precisa da Pluggy? Dá para ter o valor em tempo real?»

**Sem agregador não há caminho automático.** O que já estava acima continua valendo: o Open Finance direto é
só para instituição autorizada pelo Banco Central, e a API não oficial do Nubank está morta desde 08/2023,
além de ser proibida nos termos dele (risco de perder a conta). Hoje a Pluggy (Meu Pluggy) é o único caminho
grátis e automático encontrado.

**Saldo em tempo real:**

- A Pluggy tem um endpoint de saldo em tempo real, `GET /accounts/{id}/balance`, que busca o valor direto na
  instituição sem esperar a sincronização (resumo de busca de [docs.pluggy.ai/docs/real-time-balance](https://docs.pluggy.ai/docs/real-time-balance),
  28/12/2026; a página em si não abriu, por bloqueio de rede desta máquina).
- No item Meu Pluggy, que é o caminho grátis, isso **não está confirmado**. Esse item não aceita atualização
  forçada (`PATCH` → `400 MEU_PLUGGY_ITEM_UPDATE_NOT_ALLOWED`, seção 3) e sincroniza uma vez por dia.
- Ligar direto no banco, sem passar pelo Meu Pluggy, é plano pago (a partir de R$ 2.500/mês, seção 1). Para uma
  casa, a estrutura é ruim: paga preço de empresa por um número que o app do Nubank já mostra de graça.
  Decisão técnica tomada: não recomendar o plano pago (motivo: custo desproporcional ao uso de uma casa; o que
  reverteria: a Pluggy confirmar tempo real no Meu Pluggy, ou surgir um plano pessoal barato).

**Quase em tempo real, de graça (o que dá para montar):**

- **iPhone:** a automação «Transação» do app Atalhos dispara quando se paga com o cartão na Carteira (Apple
  Pay) e entrega o valor e a loja, que um atalho pode mandar ao Worker do Prumo. Limites: só a compra feita pela
  Carteira (não pega Pix, cartão físico nem compra on-line sem Apple Pay); não dá saldo; há relatos de falha,
  com valor vazio ou a automação parando de rodar ([fórum da Apple](https://developer.apple.com/forums/thread/765516),
  [outro relato](https://developer.apple.com/forums/thread/773745), [guia de uso](https://www.idropnews.com/ios-17/this-new-ios-17-shortcut-will-help-you-keep-track-of-your-spending/197589/)).
- **Android:** capturar a notificação do Nubank (Tasker, MacroDroid) pega compra e Pix na hora, mas quebra quando
  o texto da notificação muda (seção 4).
- **Combinação:** o saldo de ontem (Pluggy) mais os gastos de hoje (Atalhos ou notificação) dá um **saldo
  estimado** do dia. É estimativa, não saldo oficial: o Pix e o que o atalho perder ficam de fora até a
  sincronização do dia seguinte corrigir.

**Pergunta a mais para a Pluggy** (entra no texto pronto do Contigo): o saldo em tempo real
(`/accounts/{id}/balance`) funciona num item do Meu Pluggy?

## Adendo de 31/12/2026: o Meu Pluggy virou Pluggy Passport (vence as seções 1, 2.1 e a Fase 0 onde divergir)

Lido em 31/12/2026 nas páginas oficiais: [guia de uso pessoal](https://docs.pluggy.ai/en/docs/guides/meu-pluggy-personal-use.md),
[FAQ](https://docs.pluggy.ai/en/docs/get-started/faq.md), [página do Passport](https://www.pluggy.ai/passport) e
[guia da API do Passport](https://passport.pluggy.ai/api-guide).

- **Casal: respondido, pode e é grátis.** FAQ: "Couples and families can use Passport for free: each person creates
  their own account, verifies their own CPF, and connects only the accounts they hold." Conta de outro CPF aparece na
  carteira, mas não sai pela API ("Holder differs from the verified CPF"). A página comercial diz que não se conecta a
  conta do cônjuge **na sua** conta, o que é coerente com isso. A pergunta ao suporte deixou de ser necessária.
- **Sem teste de 15 dias no uso pessoal.** O teste é do Dashboard e dos planos de empresa. A credencial agora sai do
  próprio Passport, em «Acesso via API», sem Dashboard, Demo nem conector MeuPluggy.
- **O que a API precisa:** Client ID, Client Secret e o `itemId` de cada banco, copiado em «Acesso via API → Conexões na
  API» quando o status for «Disponível na API». `GET /v2/items` devolve lista vazia no acesso pessoal (confirmado: 200, n=0).
- **`https://mcp.passport.pluggy.ai/mcp`** serve só para ligar um assistente de IA (Claude, ChatGPT) às contas, em leitura.
  O Prumo não usa.
- **Credencial do dono:** no Doppler pessoal (`pessoal/prd`), `PRUMO_PLUGGY_CLIENT_ID` e `PRUMO_PLUGGY_CLIENT_SECRET`;
  `POST /auth` respondeu 200 em 31/12. O secret passou pelo chat, então deve ser trocado por um novo no Passport.
- **Testado com o Nubank do dono em 31/12, ~01h24** (`itemId` no Doppler pessoal, `PRUMO_PLUGGY_ITEM_NUBANK`):
  - `GET /accounts?itemId=` → 200, uma conta corrente com saldo.
  - **Saldo em tempo real não funciona no grátis:** `GET /accounts/{id}/balance` → `400 CONNECTOR_IS_NOT_OPEN_FINANCE`
    (o item é do conector 200, MeuPluggy). Fica a atualização a cada 24 h (`nextAutoSyncAt`).
  - `GET /v2/transactions` → 200; a 1ª página trouxe 437 transações de 31/12/2025 a 30/12/2026, todas com categoria.
    Pix e débito já dão para importar.
  - O cartão de crédito não apareceu entre as contas. O secret atual vence em 29/06/2027.
  - A conta da esposa, ligada na carteira do dono, aparece como «Titular diferente do CPF verificado» e fora da API.

## Lacunas que ficaram

- Dois titulares num app só como "uso pessoal": respondido em 31/12 (adendo acima): uma conta Passport por CPF, grátis.
- Renovação anual depois do trial vencido: não confirmada (só vale para o conector MeuPluggy no Dashboard).
- Pelo proxy MeuPluggy: faturas (`/bills`), `operationType` PIX, `billId` e saldo em tempo real não
  confirmados.
- Prazo do consentimento Open Finance do Nubank dentro do Meu Pluggy: não confirmado.
- Termos próprios do Meu Pluggy: não encontrados; o PDF geral não tem data nem versão.
- Se criar conta no Dashboard pede CNPJ ou outros dados: não confirmado.
- Nenhuma chamada com credencial real foi feita (proibido pelo contrato); o CORS foi testado só no
  preflight e em chamadas sem chave.
- `fetch` de dentro do `.msi`: não testado.
- Se o Open Finance dentro do app do Nubank aceita trazer a conta Nubank de outro titular: não confirmado
  (inferência de que não).
- Se algum app de mercado conecta dois CPFs numa conta só, e o preço vigente de cada um: não confirmado.

---

## Fontes

Todas consultadas em 05/12/2026.

**Pluggy e Meu Pluggy**
- https://meu.pluggy.ai/
- https://meu.pluggy.ai/api-guide
- https://www.pluggy.ai/meu-pluggy
- https://www.pluggy.ai/precos
- https://www.pluggy.ai/en/pricing
- https://www.pluggy.ai/docs/termos-e-condicoes-de-uso.pdf
- https://pluggy.ai/legal
- https://docs.pluggy.ai/en/docs/guides/meu-pluggy-personal-use.md
- https://mcp.pluggy.ai/pt/docs/guides/meu-pluggy-personal-use
- https://docs.pluggy.ai/en/docs/get-started/faq.md
- https://docs.pluggy.ai/en/docs/security/credentials.md
- https://docs.pluggy.ai/en/docs/security/overview.md
- https://docs.pluggy.ai/en/docs/security/ip-allowlist.md
- https://docs.pluggy.ai/en/docs/reference/authentication.md
- https://v2.docs.pluggy.ai/en/docs/reference/authentication.md
- https://docs.pluggy.ai/docs/authentication
- https://docs.pluggy.ai/en/docs/connections/connectors-coverage.md
- https://docs.pluggy.ai/en/docs/open-finance/institutions-coverage.md
- https://docs.pluggy.ai/en/docs/connections/consents.md
- https://docs.pluggy.ai/en/docs/connections/item.md
- https://docs.pluggy.ai/docs/item-lifecycle
- https://docs.pluggy.ai/en/docs/products/transactions.md
- https://docs.pluggy.ai/docs/transactions
- https://docs.pluggy.ai/docs/transaction-categories
- https://docs.pluggy.ai/en/docs/products/real-time-balance.md
- https://docs.pluggy.ai/en/docs/products/credit-card-bills.md
- https://docs.pluggy.ai/en/docs/reference/rate-limits.md
- https://docs.pluggy.ai/en/docs/open-finance/rate-limits.md
- https://docs.pluggy.ai/en/docs/reference/webhooks.md
- https://docs.pluggy.ai/en/docs/connect-widget/introduction.md
- https://docs.pluggy.ai/en/docs/guides/dashboard-connectors.md
- https://docs.pluggy.ai/llms.txt
- https://api.pluggy.ai/auth (teste de preflight CORS, sem credencial)
- https://github.com/pluggyai/meu-pluggy
- https://github.com/pluggyai/meu-pluggy/issues/2
- https://github.com/pluggyai/meu-pluggy/issues/5
- https://github.com/pluggyai/meu-pluggy/issues/12
- https://github.com/pluggyai/meu-pluggy/issues/26
- https://github.com/pluggyai/meu-pluggy/issues/28
- https://github.com/pluggyai/meu-pluggy/issues/31
- https://github.com/pluggyai/meu-pluggy/issues/33
- https://github.com/pluggyai/meu-pluggy/issues/34

**Projetos abertos**
- https://actualbudget.org/docs/advanced/bank-sync/pluggyai
- https://github.com/actualbudget/actual/blob/master/packages/sync-server/src/app-pluggyai/pluggyai-service.ts
- https://github.com/actualbudget/actual/issues/8183
- https://github.com/actualbudget/actual/pull/8380
- https://github.com/actualbudget/actual/issues/9282
- https://github.com/indaiatech/home-finops
- https://github.com/luigol/box-flow/blob/main/docs/design.md
- https://github.com/phs-analytics/Solis_Ai
- https://github.com/fellipefbarros/open-finance-pessoal/blob/main/skills/usando-meu-pluggy/SKILL.md
- https://github.com/ianoliveiran/meu-caixa
- https://github.com/TAbelha/tabelhafin
- https://docs.usesecuro.com/docs/features/bank-sync/pluggy
- https://docs.firefly-iii.org/how-to/data-importer/import/third-party-providers/
- registro npm do `pluggy-connect-sdk@2.16.0` (tarball lido pelo verificador; arquivo `dist/main/pluggy-connect.js`)

**Regulação**
- https://normativos.bcb.gov.br/Lists/Normativos/Attachments/51028/Res_Conj_0001_v10_L.pdf
- https://finsidersbrasil.com.br/regulamentacao/bc-acaba-com-limite-de-12-meses-para-compartilhamento-de-dados-no-open-finance
- https://www.normasbrasil.com.br/norma/instrucao-normativa-359-2023_442982.html

**Nubank**
- https://nubank.com.br/contrato/termos-de-uso/
- https://blog.nubank.com.br/extrato-bancario/
- https://blog.nubank.com.br/conta-conjunta/
- https://blog.nubank.com.br/web-app-o-que-da-pra-fazer-pelo-site-do-nubank/
- https://comunidade.nubank.com.br/novidades/post/exporte-extratos-diretamente-de-sua-conta-nubank-pelo-app-rbRYnw8qndyPd2S
- https://nubank.com.br/empresas/imposto-de-renda
- https://nubank.com.br/nu/open-finance-nubank
- https://nu.com/pt/sala-de-imprensa/consumidores/espaco-familia-nubank-ultravioleta-lanca-recurso-de-saldo-compartilhado
- https://nubank.com.br/ultravioleta/conta
- https://www.reclameaqui.com.br/nubank/dificuldade-em-obter-historico-de-transacoes-completo-e-em-formatos-adequados-csv-ofx-no-nubank-para-analise-pessoal_l7rwCBQzUeb08pBM/
- https://www.reclameaqui.com.br/nubank/nao-consigo-exportar-minha-fatura-em-csv_8VNRi70sdblCefnt/
- https://plusdin.com.br/como-ver-extrato-nubank/
- https://github.com/andreroggeri/pynubank
- https://github.com/melogabriel/nubank-expenses-analysis

**Agregadores e apps de mercado**
- https://belvo.com/pt-br/planos-precos/
- https://belvo.com/plans-and-pricing/
- https://finsidersbrasil.com.br/reportagem-exclusiva-fintechs/klavi-dobra-base-de-clientes-e-agora-mira-grandes-instituicoes-financeiras
- https://bpmoney.com.br/negocios/quanto-demite-97-do-quadro-de-funcionarios-em-menos-de-um-ano
- https://iniciador.com.br/en
- https://www.tabnews.com.br/GuilhermeVieira/estou-desenvolvendo-um-app-de-financas-pessoais-e-nao-consigo-pagar-o-open-finance-pluggy-r2-5k-mes-belvo-r6k-mes-tecnospeed-r1-5k-de-entrada-r540
- https://tabnews.com.br/GuilhermeVieira/resolvi-o-problema-do-open-finance-caro-que-postei-aqui-achei-uma-alternativa-e-ja-esta-em-producao
- https://www.tabnews.com.br/COSWEB/412b09de-3b59-4485-8977-0beae0862039
- https://www.mobills.com.br/pricing/
- https://www.serasa.com.br/ajuda/outros-servicos/parceria-organizze-serasa-premium
- https://www.gazetasp.com.br/cotidiano/aplicativos-agregadores-podem-ajudar-a-organizar-sua-vida-financeira/
- https://ifttt.com/applets/rXrZBGpm-adicionar-gastos-do-nubank-no-google-sheets

**Plataforma (Tauri, Pake, Cloudflare, WebView2)**
- https://v2.tauri.app/reference/config/
- https://raw.githubusercontent.com/tw93/Pake/main/src-tauri/tauri.conf.json
- https://github.com/block/buzz/issues/3490
- https://developers.cloudflare.com/workers/platform/pricing/ (dateModified 03/12/2026)
- https://developers.cloudflare.com/workers/configuration/secrets/ (dateModified 30/11/2026)
- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/cors/
- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/

**Código do Prumo lido (05/12/2026)**
- `src/dominio/config.ts`, `src/dominio/tipos.ts`, `src/dominio/projecao.ts`, `src/dominio/tempoRelativo.ts`
- `src/dados/store.ts`, `src/dados/store-local.ts`, `src/app/ContextoEspaco.tsx`, `src/app/useSerieProjetada.ts`,
  `src/app/ConfigFinanceiraTela.tsx`
- `README.md`, `package.json`, `vite.config.ts`, `iniciar.bat`, `docs/empacotar-desktop.md`
- `roadmap/2026-08-05-melhoria-app-prumo.md` (Fases 4, 5, 9; linhas 149-160, 229), `roadmap/2026-08-13-melhoria-ux-ui-logica.md` (linhas 64, 518-520)
