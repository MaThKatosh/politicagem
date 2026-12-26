#!/bin/bash
# roda a simulação em 5 processos, um grupo de países em cada
cd "$(dirname "$0")/.."; n=${1:-18}; t=$(mktemp -d); s=0
i=0; for g in br,us,gb fr,de,pt ar,mx,ru cn,in,jp ve,ng,kr; do node testes/simular.js $n $g > $t/$i 2>&1 & p[$i]=$!; i=$((i+1)); done
for i in 0 1 2 3 4; do wait ${p[$i]} || s=1; cat $t/$i; done; exit $s
