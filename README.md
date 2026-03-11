# FlorExpress

SaaS vertical para floristas. Permite que cada florista tenha uma loja online com pedidos de entrega de flores.

---

## Pré-requisitos

- Docker & Docker Compose (para banco de dados)
- Python 3.12+
- Node.js 20+

---

## Projeto rápido (desenvolvimento local)

### 1. Banco de dados (PostgreSQL via Docker)

```bash
sudo docker-compose up -d db
```

### 2. Backend (FastAPI)

```bash
cd backend
cp .env.example .env          # edite as variáveis se necessário
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Rodar migrações
alembic upgrade head

# Criar a primeira loja (manual onboarding)
python manage.py create-shop \
  --name "Rosas da Maria" \
  --slug rosas-da-maria \
  --email maria@email.com \
  --phone +5563999999999 \ 
  --password 123456

```
O phone deve ser o Whatsapp de vendas da floricultura por que sera utilizado na frente de loja.

#  Atualizar dados de uma loja

python manage.py update-shop --slug rosas-da-maria --name "Flores da Maria" --phone "(11) 99999-9999"

```
Os argumentos minimos sao o slug e o dado que se deseja atualizar.

# Iniciar servidor
uvicorn app.main:app --reload
```

API disponível em: http://localhost:8000  
Docs automáticas: http://localhost:8000/docs

### 3. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Frontend disponível em: http://localhost:5173

Loja pública: http://localhost:5173/rosas-da-maria  
Painel da florista: http://localhost:5173/dashboard

---

## Docker completo (produção local)

```bash
# Copie e configure o .env do backend primeiro
cp backend/.env.example backend/.env

docker compose up --build
```

---

## Estrutura do projeto

```
florexpress/
├── backend/
│   ├── app/
│   │   ├── api/          # Rotas (public/ e dashboard/)
│   │   ├── auth/         # JWT e segurança
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Lógica de negócio
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── alembic/          # Migrações
│   ├── manage.py         # CLI de administração
│   └── requirements.txt
│
├── frontend/
│   └── src/
│       ├── api/          # Cliente HTTP
│       ├── components/   # Componentes reutilizáveis
│       ├── contexts/     # Auth e Cart
│       ├── hooks/        # usePolling
│       ├── pages/
│       │   ├── storefront/  # Loja pública
│       │   └── dashboard/   # Painel da florista
│       ├── types/        # TypeScript types
│       └── utils/        # Formatação e labels PT-BR
│
└── docker-compose.yml
```

---

## Fluxo do cliente

1. Acessa `/{shop_slug}`
2. Adiciona produtos ao carrinho
3. Clica "Finalizar pedido"
4. Preenche formulário de entrega e envia comprovante
5. Vê tela de confirmação com número do pedido

## Fluxo da florista

1. Faz login em `/dashboard`
2. Cria e gerencia produtos
3. Visualiza pedidos (atualização automática a cada 60s)
4. Atualiza status de pedido e pagamento
