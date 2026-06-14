# TaskFlow — Gerenciador de Tarefas

API REST de gerenciamento de tarefas construída com Node.js e Express, com frontend servido via Nginx e banco de dados PostgreSQL, desenvolvida como trabalho prático para demonstrar o uso de Docker e GitHub Actions num fluxo de desenvolvimento real.

## Sobre o projeto

Este repositório foi criado com fins didáticos para a disciplina de **Gestão de Configuração de Software** do curso de **Bacharelado em Engenharia de Software do IFSP campus São Carlos**.

O sistema é uma aplicação de lista de tarefas (to-do), mas o foco do trabalho está na infraestrutura: orquestração de múltiplos serviços com Docker Compose e automação de build e publicação de imagens com GitHub Actions.

## Integrantes

| Nome | GitHub |
|---|---|
| Pedro Silva de Andrade | [@PontuuuCOM](https://github.com/PontuuuCOM) |
| Munir Youssif Ferreira Abbas | [@abbasmunir](https://github.com/abbasmunir) |
| Maria Clara Passareli Alves | [@passareliscoding](https://github.com/passareliscoding) |

## Serviços

O projeto é composto por 3 serviços orquestrados via Docker Compose:

| Serviço | Tecnologia | Porta |
|---|---|---|
| `postgres` | PostgreSQL 16 (Alpine) | interno |
| `backend` | Node.js + Express | interno |
| `frontend` | HTML/CSS/JS + Nginx | 8080 |

Apenas o frontend é exposto ao host. Os demais serviços se comunicam pela rede interna Docker.

## Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/)

## Como rodar

```bash
# 1. Clone o repositório
git clone https://github.com/PontuuuCOM/Aplicacao_de_Docker.git
cd Aplicacao_de_Docker

# 2. Configure as variáveis de ambiente
copy .env.example .env

# 3. Suba os serviços
docker compose up --build -d
```

Acesse em **http://localhost:8080**

Para encerrar:

```bash
docker compose down
```

Para encerrar e apagar os dados do banco:

```bash
docker compose down -v
```

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/tasks` | Lista todas as tarefas |
| `GET` | `/tasks/:id` | Busca uma tarefa |
| `POST` | `/tasks` | Cria uma tarefa |
| `PUT` | `/tasks/:id` | Atualiza uma tarefa |
| `DELETE` | `/tasks/:id` | Remove uma tarefa |

Exemplo de body para POST/PUT:

```json
{
  "title": "Estudar Docker",
  "description": "Revisar docker-compose e volumes",
  "completed": false
}
```

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `DB_HOST` | `postgres` | Host do banco |
| `DB_PORT` | `5432` | Porta do PostgreSQL |
| `DB_USER` | `postgres` | Usuário do banco |
| `DB_PASSWORD` | `postgres` | Senha do banco |
| `DB_NAME` | `tododb` | Nome do banco |
| `PORT` | `3000` | Porta da API |

## GitHub Actions (atividade extra)

O workflow `docker-publish.yml` é disparado automaticamente a cada push na branch `main` ou publicação de release. Ele:

1. Faz login no GitHub Container Registry (GHCR)
2. Gera tags automáticas (`latest`, `sha-*`, versão semântica)
3. Faz build e push das imagens do backend e do frontend

As imagens ficam disponíveis em:

```
ghcr.io/PontuuuCOM/Aplicacao_de_Docker/backend:latest
ghcr.io/PontuuuCOM/Aplicacao_de_Docker/frontend:latest
```

Para acionar um release com versão semântica:

```bash
git tag v1.0.0
git push origin v1.0.0
```
