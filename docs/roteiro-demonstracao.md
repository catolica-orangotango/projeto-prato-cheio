# Roteiro da demonstração (3 minutos)

*Unidade 3 · integração. Antes de começar: `docker compose up -d --wait`, `npm run db:migrar`, `npm start` e o navegador aberto em `http://localhost:3000`, com o banco vazio.*

## 0:00 – 0:20 · O que é

> "Esse é o Prato Cheio. A ideia é simples: quem tem comida sobrando publica a doação, a ONG pega antes de estragar e o entregador confirma a retirada. Tudo que vocês vão ver está na `main`, rodando com PostgreSQL, e o CI passa a cada PR."

## 0:20 – 1:30 · O fluxo funcionando (histórias 1 a 6)

1. **Doador publica:** Tipo `Pão`, `20 kg`, validade amanhã, nome `Padaria Central` → **Publicar**.
   > "Publiquei e já apareceu em *Doações disponíveis*, ordenada pela validade."
2. **ONG aceita:** clica em **Aceitar**.
   > "Saiu da lista de disponíveis e foi para *Aguardando retirada*, já com a ONG vinculada."
3. **Entregador confirma:** clica em **Confirmar retirada**.
4. **Coordenador:** em *Doações coletadas no período*, deixa a data de hoje → **Consultar**.
   > "Aqui a ONG vê quanto coletou no dia: 1 doação."
5. **Vigilância:** **Consultar estoque**.
   > "A vigilância sanitária vê o que está com a ONG e se algo já venceu."
6. **Doador acompanha:** em *Minhas doações*, `Padaria Central` → **Consultar minhas doações**.
   > "E o doador consegue ver que a doação dele foi coletada. É a história 6, que entrou junto com o PostgreSQL."

## 1:30 – 2:10 · Caso de erro

1. Publicar `Arroz`, `10 kg`, com a **validade de ontem**.
   > "Aqui o sistema recusa e diz o motivo: validade já vencida. E nada foi gravado, a lista continua igual." (CA 1.2 / RN1)
2. *(Se der tempo)* Abrir a página em duas abas, aceitar a mesma doação nas duas.
   > "A segunda aba recebe 'doação já foi aceita por outra ONG'. Uma doação, uma ONG só." (CA 2.2 / RN3)

## 2:10 – 2:45 · Limitações (sem esconder)

> "O que ainda não está bom:
> - não tem login: ONG, doador e vigilância são só texto;
> - na tela a ONG é sempre 'Minha ONG', e pela API dá pra aceitar com o nome da ONG em branco;
> - a tela não mostra a data de criação da doação;
> - não tem proximidade (RN4), porque a gente não guarda localização;
> - as datas estão em UTC, então perto da meia-noite o 'hoje' pode ficar errado."

## 2:45 – 3:00 · Fechamento

> "Pra provar que funciona: 54 testes de API e 22 de fluxo pela tela, todos com PostgreSQL, o CI verde na `main` e os cenários com esperado e obtido no `docs/validacao.md`. É isso, valeu!"
