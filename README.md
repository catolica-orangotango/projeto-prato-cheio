# Prato Cheio

Projeto da disciplina **Análise, Projeto e Desenvolvimento Ágil**.
Conecta doadores de alimentos excedentes a ONGs, antes que a comida se perca.

> Este repositório é a base do produto que evolui nas três unidades:
> walking skeleton (U1) → incremento guiado pelo projeto (U2) → produto refatorado (U3).

**Documentação:** fica em [`docs/`](docs/). Comece pela [análise](docs/analise.md) e pelo [projeto](docs/projeto.md); o mapa completo está na seção [Documentação](#documentação).

## Integrantes
- Gustavo Vinicius Taques (@gustavotaques)
- João Pedro Angélico (@joaopedroangelico)
- Luis Fernando Pereira (@Luis-Fernando-Pereira)
- Vynicyus Candido (@VynicyusCandido)

## Como rodar

Requisitos: **Node.js 22.13 ou superior** e **Docker** (para o PostgreSQL local, [ADR 0001](docs/adr/0001-banco-de-dados-sqlite-para-postgresql.md)).

> Esta é a **stack preferencial** da disciplina. Se o seu grupo optar por outra, registre o ADR de justificativa e garanta os mesmos compromissos: repositório público com CI verde, rota de saúde, testes por um comando, os três comandos documentados aqui no README e banco relacional migrado para PostgreSQL na Unidade 3.

```bash
docker compose up -d --wait   # sobe o PostgreSQL local
npm install       # só na primeira vez
npm run db:migrar # cria o schema
npm start         # sobe em http://localhost:3000
npm test          # roda os testes de API e regras (detalhes abaixo)
npm run dev       # sobe recarregando a cada alteração
```

Sem configurar nada, a aplicação usa o banco do `docker-compose.yml`. Para outro PostgreSQL, defina `DATABASE_URL` (veja [`.env.example`](.env.example)). Se a porta 5432 já estiver em uso, suba com `PORTA_BANCO=5433` e use 5433 em `DATABASE_URL` e `DATABASE_URL_TESTE`. Os dados de um `dados.sqlite` antigo **não** são copiados.

## Como rodar os testes

São dois tipos de teste, os dois com **Node.js 22.13 ou superior** (com nvm: `nvm use 22`). Os dois precisam do PostgreSQL no ar e usam o banco `pratocheio_teste`, que é **apagado** a cada execução (troque com `DATABASE_URL_TESTE`). Se o volume do Docker é antigo e esse banco não existe: `docker compose exec postgres createdb -U pratocheio pratocheio_teste`.

### Testes de API e regras de negócio (Vitest)

Ficam em `tests/*.test.js` e chamam as rotas e as regras direto, sem navegador.

```bash
npm test                 # roda todos, em segundos
npm run test:cobertura   # o mesmo, com relatório em coverage/index.html
```

### Testes de fluxo pela interface (Playwright)

Ficam em `tests/e2e/*.e2e.js`. Abrem o Chromium em tamanho de celular e clicam na tela como o usuário, cobrindo as histórias 1 a 6 ([ADR 0007](docs/adr/0007-playwright-para-testes-de-fluxo.md)). Por usarem navegador, ficam fora do `npm test`.

```bash
npx playwright install chromium   # só na primeira vez: baixa o navegador (~120 MB)
npm run test:e2e                  # roda todos
```

O `npm run test:e2e` sobe sozinho o próprio servidor, na porta 3100, com o banco de teste; não precisa rodar `npm start` antes.

```bash
npx playwright test publicar   # só um arquivo (nome parcial serve)
npx playwright test --headed   # mostra o navegador abrindo e clicando
npx playwright test --ui       # modo interativo, passo a passo
npx playwright show-report     # abre o relatório HTML da última execução
```

Quando um teste falha, a screenshot e o trace ficam em `test-results/`. Para ver o trace: `npx playwright show-trace test-results/<pasta-do-teste>/trace.zip`.

### Qualidade de código

```bash
npm run lint             # ESLint: aponta erros comuns no código
npm run formatar         # Prettier: formata src/, tests/ e configs
npm run formatar:checar  # Prettier: só confere, sem alterar
```

O CI (`.github/workflows/ci.yml`) roda lint, formatação, `npm run test:cobertura` e, num job separado, `npm run test:e2e`, os dois com um PostgreSQL de serviço. O Pull Request só entra com tudo verde.

## Documentação

Toda a documentação do projeto fica na pasta [`docs/`](docs/):

| O quê | Onde |
|---|---|
| **Análise**: stakeholders, histórias de usuário, critérios de aceite (CA), regras de negócio (RN), riscos | [`docs/analise.md`](docs/analise.md) |
| **Projeto**: arquitetura, decisões de projeto (D1, D2…), como cada história foi implementada e testada | [`docs/projeto.md`](docs/projeto.md) |
| **Validação**: cenários de integração, evidências e critérios de aceite | [`docs/validacao.md`](docs/validacao.md) |
| **Roteiro da demonstração** de 3 minutos: fluxo, caso de erro e limitações | [`docs/roteiro-demonstracao.md`](docs/roteiro-demonstracao.md) |
| **ADRs**: cada decisão arquitetural com contexto, alternativas e consequências (modelo em `0000`) | [`docs/adr/`](docs/adr/) |
| **Diagramas UML**: versão gerada pela IA, versão final e correções | [`docs/diagramas/`](docs/diagramas/) |
| **Retrospectivas** de cada iteração | [`docs/retrospectivas/`](docs/retrospectivas/) |
| **Atividades de aula** | [`docs/atividades/`](docs/atividades/) |

## O banco: PostgreSQL

Na Unidade 1 o projeto usava SQLite. A troca para **PostgreSQL** foi decidida no [ADR 0001](docs/adr/0001-banco-de-dados-sqlite-para-postgresql.md) e implementada na Unidade 3: contêiner `postgres:16-alpine` no desenvolvimento e no CI, driver `pg`, SQL direto. A conexão e o schema ficam em `src/db.js`.

## Estrutura

```
src/server.js        entrypoint (npm start)
src/db.js            conexão e schema do banco (PostgreSQL)
src/app.js           rotas da API
src/doacoes.js       regras de negócio
src/repositorio.js   acesso ao banco (SQL)
public/index.html    interface (funciona no celular)
tests/               testes de API e regras (Vitest)
tests/e2e/           testes de fluxo pela interface (Playwright)
docs/                documentação (ver a seção Documentação)
docs/analise.md      documento de análise   (Trabalho 1)
docs/projeto.md      documento de projeto   (Trabalho 2)
docs/adr/            decisões arquiteturais (Trabalho 2)
docs/diagramas/      diagramas UML: versão da IA, final e correções (N2)
docs/retrospectivas/ retrospectiva de cada iteração
.github/workflows/   pipeline de CI
```

## Como trabalhar (fluxo de Pull Request)

A partir da Unidade 2, **nada entra direto na `main`**:

```bash
git checkout -b historia/ong-aceita-doacao
# ... implementa, escreve o teste, roda npm test ...
git commit -m "ONG aceita uma doação e ela sai da lista"
git push -u origin historia/ong-aceita-doacao
```

Abra o Pull Request no GitHub, preencha o template, espere o **CI ficar verde** e
peça a revisão de **outro integrante**. Só então faça o merge.

## O que já está pronto e o que falta

Pronto: histórias 1 a 6 implementadas e testadas, sobre PostgreSQL, com CI.

Falta: autenticação (ONG, doador e vigilância são texto livre), escolher a ONG na tela de aceite, mostrar a data de criação na tela, tipos de data com fuso e a cópia de dados antigos do SQLite.

## Uso de IA

A IA pode participar da produção, mas o grupo é responsável por verificar, testar,
corrigir e **defender** o resultado. Registre em cada Pull Request o que foi gerado
com IA e o que vocês alteraram.
