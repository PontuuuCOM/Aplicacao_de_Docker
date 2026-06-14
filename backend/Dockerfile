# Etapa 1: instalação de dependências
FROM node:20-alpine AS builder

WORKDIR /projeto

# Copia manifests primeiro — aproveita cache de camadas do Docker
COPY package.json package-lock.json* ./

# npm ci usa o lock file se existir (reprodutível); cai para npm install se não existir
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi

# Copia o restante do código
COPY . .

# Etapa 2: imagem final mínima e segura
FROM node:20-alpine

WORKDIR /projeto

# Boas práticas: roda como usuário não-root (evita privilege escalation)
RUN addgroup -S projetogroup && adduser -S projetouser -G projetogroup

COPY --from=builder --chown=projetouser:projetogroup /projeto /projeto

USER projetouser

EXPOSE 3000

# Exec form garante que SIGTERM chegue ao Node (graceful shutdown)
CMD ["node", "index.js"]
