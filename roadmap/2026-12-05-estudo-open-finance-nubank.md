# Estudo: ligar as duas contas Nubank ao Prumo por Open Finance, de graça

> Plano escrito em 05/12/2026 (sábado, ~17h), a partir do áudio do Gabriel de 16h49
> (`Documents/Reco/gravacao_reco_2026-12-05_16-49-52.txt`). Executor: quem nunca viu a conversa.
> Este md é o contrato; o resultado do estudo vai em `2026-12-05-estudo-open-finance-nubank.d/estudo.md`
> e o entregável de leitura dele em `2026-12-05-estudo-open-finance-nubank.d/estudo.html` (standalone).

## O pedido (fala dele, resumida)

- Um web app para a gestão financeira dele e da mulher; cada um tem uma conta Nubank.
- As soluções do mercado são pagas; ele quer **grátis**. Acha que precisa de Open Finance; viu algo
  chamado "meu plugin" (provável: **MeuPluggy**, da Pluggy) e não sabe se precisa dele.
- **Mínimo:** ver o saldo dele e o dela ao mesmo tempo. **Opcional:** gastos de Pix, crédito e débito.
- De preferência dentro do **Prumo** (o app de finanças da casa, incompleto), que já tem gastos previstos,
  a pagar e a receber; a conexão ajudaria na "inserção automática" do Prumo.
- Ele pediu **um estudo** para tornar isso possível. Não pediu código.

## Relação com o roadmap do Prumo

É o passo 48 do [roadmap de 05/08](2026-08-05-melhoria-app-prumo.md) ("avaliar agregador Pluggy/Belvo:
preço real, escopo de dados, o que a conexão exige; pronto quando existe um md de decisão com números").
A fala de hoje **antecipa** o passo 48 (fala dele vence o "OFX primeiro" do roteiro). Decisão técnica
tomada: o estudo sai agora, antes das Fases 4, 7, 8 e 9 (motivo: pedido dele; reverteria: ele dizer que
prefere seguir a ordem antiga).

Restrições que o estudo tem de respeitar ou dizer que quebra (roadmap § "A arquitetura que sustenta"):
1. local-first de verdade (estático, offline, backend é enfeite opcional);
2. módulo online liga em runtime (colar URL e chave em Configurações), nunca por fork;
3. nada nominal no código (zero nome de banco ou pessoa hardcoded).
Mais: "cada um roda a sua instância"; agregador entra como módulo, com a chave de API do próprio usuário.

## Perguntas que o estudo responde, nesta ordem

1. **Dá para fazer grátis?** Sim/não, com fonte primária (URL + o que a página diz, consultada em 12/2026).
2. **Menor caminho para "ver os dois saldos"** (provavelmente não depende do realizado da Fase 4).
3. **Caminho para a "inserção automática"** (transações → lançamentos do Prumo; depende da Fase 4 e 9).
4. **O que cada caminho quebra** das três regras e do "cada um roda a sua instância".
5. **Riscos:** termos de uso, consentimento (validade, renovação), frequência de atualização, segredo
   no navegador, CORS, privacidade (dado dos dois), o que acontece quando o serviço grátis acaba.

## Frentes de pesquisa (paralelas)

- **A. MeuPluggy + API da Pluggy:** existe, é grátis, termos de uso pessoal, cobre Nubank (conta, cartão,
  Pix), dois CPFs numa conta só ou um por pessoa, como o app consome (API key, client id/secret),
  limites, validade do consentimento, frequência de atualização, CORS / chamada direta do navegador.
- **B. Projetos abertos que já fazem isso** (Actual Budget, Firefly III e afins com Pluggy/MeuPluggy):
  como integraram, o que exige do usuário, armadilhas relatadas.
- **C. Alternativas:** Belvo e outros agregadores (preço/plano grátis), Open Finance direto (pessoa física
  não é participante autorizada; confirmar), API não oficial do Nubank (risco de termos e de quebra),
  export OFX/CSV do Nubank como piso gratuito, outros (e-mail de notificação etc.).
- **D. Encaixe no Prumo:** onde saldo e transação cairiam no modelo de dados hoje, o que falta (Fase 4,
  9), se o app (Vite estático + `.msi` do pake/Tauri) consegue chamar API externa sem servidor, e o
  desenho mínimo (ex.: Worker da Cloudflare como proxy do segredo) dentro das três regras.

Depois: verificação adversarial das afirmações que sustentam a recomendação (contra a página oficial),
síntese e crítica de completude.

## Limites (não cruzar)

- Nada de criar conta em agregador nem conectar banco durante o estudo: conta no nome dele é **B2**;
  consentimento no app do banco é ação física dele e dela (**P**); qualquer custo é **B3**.
  Isso vai para `cerebro/pessoal/contigo.md` com classe e recomendação.
- Buscas na web sem nome dele, da mulher nem do projeto.
- Sem código no Prumo nesta tarefa.

## Passos

1. [ ] Pesquisa em paralelo (A, B, C, D), com fonte por afirmação.
2. [ ] Verificação adversarial das afirmações-chave.
3. [ ] Síntese em `…d/estudo.md` + `…d/estudo.html` (leigo, celular e desktop).
4. [ ] Marcar o passo 48 no roadmap de 05/08 com link para o estudo; atualizar o hub
       `cerebro/projetos/prumo.md`; pendências dele no `contigo.md`.
5. [ ] Diário pessoal (fragmento) e commit no `prumo` e no `C:\Dev`.

**Pronto quando:** o estudo responde as 5 perguntas com fonte, diz o caminho recomendado e o que fica
com ele, e o HTML abre no navegador dele.
