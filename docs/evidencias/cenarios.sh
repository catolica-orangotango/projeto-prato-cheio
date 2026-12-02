#!/usr/bin/env bash
# Cenários de integração contra o servidor no ar. Uso: bash docs/evidencias/cenarios.sh [url]
set -u
URL=${1:-http://localhost:3000}
MARCA=$(date +%s)
DOADOR="Padaria-$MARCA"
ONG="ONG-A-$MARCA"
dia() { node -p "new Date(Date.now() + $1 * 864e5).toISOString().slice(0, 10)"; }
HOJE=$(dia 0)
FALHAS=0

# passo "nome" status "trecho esperado" argumentos do curl...
passo() {
  local nome=$1 status=$2 trecho=$3
  shift 3
  local saida codigo
  saida=$(curl -s -w '\n%{http_code}' "$@")
  codigo=${saida##*$'\n'}
  CORPO=${saida%$'\n'*}
  local veredito=OK
  if [[ $codigo != "$status" || $CORPO != *"$trecho"* ]]; then
    veredito=FALHOU
    FALHAS=$((FALHAS + 1))
  fi
  printf '%s\n  esperado: HTTP %s contendo %s\n  obtido:   HTTP %s %s\n  %s\n\n' \
    "$nome" "$status" "$trecho" "$codigo" "$CORPO" "$veredito"
}
id_de() { node -p 'JSON.parse(process.argv[1]).id' "$CORPO"; }
json=(-H 'Content-Type: application/json')
publicar() { echo "{\"tipo\":\"$1\",\"quantidade\":20,\"unidade\":\"kg\",\"validade\":\"$2\",\"doador\":\"$DOADOR\"}"; }

echo "Servidor: $URL"
echo "Execução: $(date -u '+%Y-%m-%d %H:%M:%S') UTC"
echo
echo '== Cenário A: ciclo completo da doação (histórias 1 a 6)'
passo 'A1 doador publica' 201 '"status":"disponivel"' "${json[@]}" -d "$(publicar Pao "$(dia 1)")" "$URL/api/doacoes"
ID=$(id_de)
passo 'A2 ONG vê na lista' 200 "\"doador\":\"$DOADOR\"" "$URL/api/doacoes"
passo 'A3 ONG aceita' 200 '"status":"aceita"' "${json[@]}" -d "{\"ong\":\"$ONG\"}" "$URL/api/doacoes/$ID/aceitar"
passo 'A4 entregador vê pendente' 200 "\"ong\":\"$ONG\"" "$URL/api/doacoes/aceitas"
passo 'A5 entregador confirma retirada' 200 '"status":"coletada"' -X POST "$URL/api/doacoes/$ID/coletar"
passo 'A6 coordenador conta coletas' 200 '"total":1' "$URL/api/relatorios/coletas?ong=$ONG&inicio=$HOJE&fim=$HOJE"
passo 'A7 vigilância consulta a ONG' 200 '"vencida":false' "$URL/api/relatorios/estoque?ong=$ONG"
passo 'A8 doador acompanha' 200 '"status":"coletada"' "$URL/api/doador/doacoes?doador=$DOADOR"

echo '== Cenário B: erros que atravessam as histórias'
passo 'B1 segunda ONG tenta aceitar (RN3)' 400 'já foi aceita por outra ONG' "${json[@]}" -d '{"ong":"ONG-B"}' "$URL/api/doacoes/$ID/aceitar"
passo 'B2 coleta repetida' 400 'já foi coletada' -X POST "$URL/api/doacoes/$ID/coletar"
passo 'B3 validade vencida (RN1)' 400 'validade já vencida' "${json[@]}" -d "$(publicar Leite "$(dia -1)")" "$URL/api/doacoes"
passo 'B4 coleta sem aceite: publica' 201 '"id"' "${json[@]}" -d "$(publicar Arroz "$(dia 3)")" "$URL/api/doacoes"
ID2=$(id_de)
passo 'B4 coleta sem aceite: tenta coletar' 400 'ainda não foi aceita' -X POST "$URL/api/doacoes/$ID2/coletar"
passo 'B5 o vínculo da primeira ONG se manteve' 200 "\"ong\":\"$ONG\"" "$URL/api/doador/doacoes?doador=$DOADOR"

echo '== Observação C: aceite com nome de ONG em branco (limitação conhecida)'
passo 'C1 o sistema aceita e grava a ONG vazia' 200 '"ong":""' "${json[@]}" -d '{"ong":"  "}' "$URL/api/doacoes/$ID2/aceitar"

echo "Passos com falha: $FALHAS"
exit "$FALHAS"
