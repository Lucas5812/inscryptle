#!/usr/bin/env bash
# Constrói as 4 imagens, envia para o ECR e (se os serviços já existirem) manda o ECS atualizar.
# Uso:  export REGIAO=us-east-1 && bash deploy/publicar.sh
# Primeira vez (serviços do ECS ainda não criados): o script só envia as imagens e avisa.
set -euo pipefail

: "${REGIAO:?defina a região, ex.: export REGIAO=us-east-1}"
CLUSTER="${CLUSTER:-inscryptle}"
CONTA="$(aws sts get-caller-identity --query Account --output text)"
REGISTRO="$CONTA.dkr.ecr.$REGIAO.amazonaws.com"
TAG="$(git rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M)"

declare -A ARQUIVOS=( [gateway]=gateway/server.js [cartas]=services/cartas/server.js [jogo]=services/jogo/server.js [usuarios]=services/usuarios/server.js )
declare -A PORTAS=( [gateway]=3000 [cartas]=3001 [jogo]=3002 [usuarios]=3003 )
SERVICOS=(cartas usuarios jogo gateway)

aws ecr get-login-password --region "$REGIAO" | docker login --username AWS --password-stdin "$REGISTRO"

for s in "${SERVICOS[@]}"; do
  repo="inscryptle-$s"
  aws ecr describe-repositories --region "$REGIAO" --repository-names "$repo" >/dev/null 2>&1 \
    || aws ecr create-repository --region "$REGIAO" --repository-name "$repo" >/dev/null

  # linux/amd64: as tarefas do Fargate dos arquivos deploy/ecs/*.json são X86_64
  # (importante se você estiver num Mac com chip Apple)
  docker build --platform linux/amd64 \
    --build-arg ARQUIVO="${ARQUIVOS[$s]}" --build-arg PORTA="${PORTAS[$s]}" \
    -t "$REGISTRO/$repo:latest" -t "$REGISTRO/$repo:$TAG" .
  docker push "$REGISTRO/$repo:latest"
  docker push "$REGISTRO/$repo:$TAG"
done

for s in "${SERVICOS[@]}"; do
  if aws ecs update-service --region "$REGIAO" --cluster "$CLUSTER" --service "inscryptle-$s" --force-new-deployment >/dev/null 2>&1; then
    echo "Atualizando inscryptle-$s no ECS..."
  else
    echo "Serviço inscryptle-$s ainda não existe no cluster $CLUSTER (normal na primeira vez)."
  fi
done
echo "Pronto. Versão enviada: $TAG"
