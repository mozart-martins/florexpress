# Florexpress — Landing Page

## Visão geral

Projeto React estático gerado com Vite. Contém apenas o frontend da landing page do Florexpress, sem backend, banco de dados ou geração de código.

## Stack

- **Framework**: React 19
- **Build tool**: Vite 6
- **Estilização**: Tailwind CSS v4 + shadcn/ui (Radix UI)
- **Roteamento**: Wouter
- **Linguagem**: TypeScript

## Estrutura

```text
landingpage/
├── src/
│   ├── main.tsx              # Entry point
│   ├── App.tsx               # Componente raiz com roteamento
│   ├── index.css             # Estilos globais (Tailwind)
│   ├── components/
│   │   └── ui/               # Componentes shadcn/ui
│   ├── hooks/                # Hooks utilitários
│   ├── lib/
│   │   └── utils.ts          # Funções utilitárias (cn, etc.)
│   └── pages/
│       ├── LandingPage.tsx   # Página principal (dados mockados)
│       └── not-found.tsx     # Página 404
├── index.html                # HTML raiz
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Como rodar

### Pré-requisitos

- Node.js 18+ (recomendado: 20+)
- npm (ou pnpm/yarn)

### Instalar dependências

```bash
npm install
```

### Iniciar servidor de desenvolvimento

```bash
npm run dev
```

Abre em `http://localhost:5173`

### Gerar build de produção

```bash
npm run build
```

Os arquivos gerados ficam em `dist/`.

### Pré-visualizar o build

```bash
npm run preview
```

