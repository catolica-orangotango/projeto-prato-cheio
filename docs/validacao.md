# Validação do produto — integração e critérios de aceite

*Unidade 3 · integração · 2026-11-30 · código testado: commit `79a9475` (branch `feat/integracao-postgresql`)*

Roteiro da demonstração: [roteiro-demonstracao.md](roteiro-demonstracao.md).

## 1. Como repetir

```bash
docker compose up -d --wait
npm ci && npm run db:migrar
npm start                                   # em um terminal
bash docs/evidencias/cenarios.sh            # em outro
npm run test:cobertura && npm run test:e2e  # test:e2e pede `npx playwright install chromium` na primeira vez
```

Se a porta 5432 estiver ocupada, veja a seção "Como rodar" do [README](../README.md). Nesta execução usamos a 5433 e o servidor na porta 3200.

## 2. Testes e integração

| Verificação | Resultado | Evidência |
|---|---|---|
| Testes de API e regras, com PostgreSQL | 54 de 54; 100% das linhas de `src/` | [testes-postgresql.txt](evidencias/testes-postgresql.txt) |
| Testes de fluxo pela tela, com PostgreSQL | 22 de 22 | [testes-postgresql.txt](evidencias/testes-postgresql.txt) |
| Cenários HTTP contra o sistema no ar | todos os passos OK | [cenarios.txt](evidencias/cenarios.txt) |
| Estado gravado no banco | PostgreSQL 16, linhas conferidas por `psql` | [banco-postgresql.txt](evidencias/banco-postgresql.txt) |
| Pipeline no GitHub (`.github/workflows/ci.yml`) | verde no merge da `main`: `build-e-testes` (lint, formatação, testes com cobertura, aplicação sobe) e `testes-de-fluxo` (Playwright), os dois com PostgreSQL 16 | [execução 46479127494](https://github.com/catolica-orangotango/projeto-prato-cheio/actions/runs/46479127494) |
| Merge na `main` | integração com PostgreSQL na `main` pelo PR #49 (merge `e5b4f9d`, 2026-11-30); os incrementos anteriores entraram pelos PRs #19 a #48 | [PR #49](https://github.com/catolica-orangotango/projeto-prato-cheio/pull/49); `git log --merges` |

## 3. Cenários de integração

Saída completa, com cada resposta, em [cenarios.txt](evidencias/cenarios.txt).

### Cenário A — ciclo completo da doação (histórias 1 a 6)

| Passo | Esperado | Obtido |
|---|---|---|
| A1. Doador publica | 201, `disponivel` | igual |
| A2. ONG vê na lista | a doação aparece | igual |
| A3. ONG aceita | `aceita`, com a ONG | igual |
| A4. Entregador vê a pendência | aparece nas aceitas | igual |
| A5. Entregador confirma a retirada | `coletada`, com data | igual |
| A6. Coordenador conta as coletas do dia | total 1 | igual |
| A7. Vigilância consulta a ONG | 1 item, não vencido | igual |
| A8. Doador acompanha | vê `coletada` | igual |

### Cenário B — casos de erro

| Passo | Esperado | Obtido |
|---|---|---|
| B1. Segunda ONG aceita a mesma doação (RN3) | 400, já aceita | igual |
| B2. Coleta repetida | 400, já coletada | igual |
| B3. Publicar com validade vencida (RN1) | 400, validade vencida | igual |
| B4. Coletar doação sem aceite | 400, ainda não aceita | igual |
| B5. Depois dos erros, o vínculo com a primeira ONG | mantido | igual |

### Observação C — aceite com nome em branco

Enviando a ONG só com espaços, o sistema **aceita** a doação e grava a ONG vazia. O resultado obtido confirma a falha: a doação sai da lista sem ficar vinculada a ninguém. O passo aparece como "OK" no script porque ele registra o comportamento atual. A tela não permite esse caso (envia sempre "Minha ONG"); a API permite.

## 4. Critérios de aceite da Unidade 1

Fonte: [analise.md](analise.md).

| Critério | Situação | Evidência e observação |
|---|---|---|
| **CA 1.1** — doação válida fica disponível e aparece na lista | **Atende** | testes de API e e2e `CA 1.1`; cenário A1, A2 |
| **CA 1.2** — dado inválido: recusa, informa o motivo, nada é gravado | **Atende** | testes de validação; e2e `CA 1.2`; cenário B3 |
| **CA 1.3** — constam os dados e a data/hora de criação | **Atende parcialmente** | a API devolve `criada_em` (cenário A1), em UTC; a **tela não mostra** a data de criação |
| **CA 2.1** — aceita, vinculada à ONG, sai da lista | **Atende parcialmente** | cenário A3; na tela a ONG é sempre "Minha ONG", e a API aceita nome em branco (observação C) |
| **CA 2.2** — segunda ONG é recusada, vínculo mantido | **Atende** | teste de aceite duplo e de aceites simultâneos; cenário B1, B5 |
| **CA 2.3** — lista com os campos, da validade mais próxima à mais distante | **Atende** | teste de ordenação; a tela segue a ordem da API |
| **RN1** — dados mínimos | **Atende** | testes de validação; cenário B3 |
| **RN2** — só aparece o que está disponível e não vencido | **Atende** | teste de doação vencida fora da lista |
| **RN3** — uma doação, uma ONG | **Atende** | trava no `UPDATE`; teste com dois aceites simultâneos |
| **RN4** — proximidade | **Não atende** | o modelo não guarda localização; fora do escopo desde a Unidade 1 |

As histórias 3 a 6 (CA 3.x a 6.x) são cobertas pelos testes da seção 2 e atravessadas pelos cenários A e B.

## 5. Limitações

- Sem autenticação: ONG, doador e vigilância são texto livre.
- Aceite com nome de ONG em branco é permitido pela API.
- A tela não escolhe a ONG nem mostra a data de criação.
- Datas em UTC, em colunas de texto: perto da meia-noite no Brasil, "hoje" pode divergir.
- Dados de um `dados.sqlite` antigo não são copiados para o PostgreSQL.
