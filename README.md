# Tabela FIPE Explorer

Aplicação web em **Angular 22** para consulta de preços médios de veículos na **Tabela FIPE** (carros, motos e caminhões), com seletores pesquisáveis em cascata, comparação lado a lado de até 3 veículos e histórico de consultas persistido no navegador.

![Tela principal do Tabela FIPE Explorer](docs/screenshot.png)

## Funcionalidades

- **Categorias completas**: abas dedicadas para **Carros**, **Motos** e **Caminhões**.
- **Busca em cascata com filtro**: seleção pesquisável (com normalização de acentos) de **Marca → Modelo → Ano/Combustível**.
- **Cartão de preço FIPE**: exibe valor médio em BRL, código FIPE, mês de referência, ano modelo e combustível.
- **Comparador lado a lado**: compare até **3 veículos** simultaneamente com destaque para menor/maior valor e cálculo automático da diferença de preço.
- **Histórico persistido**: salva consultas recentes em `localStorage` com busca por marca, modelo ou código FIPE e filtro por categoria.
- **Estados completos**: indicadores de carregamento, tratamento de erros com botão de **Tentar novamente** e estados vazios informativos.

## API Pública Utilizada

- **Parallelum FIPE API** (pública e sem necessidade de chave):
  - `GET https://parallelum.com.br/fipe/api/v1/{tipo}/marcas`
  - `GET https://parallelum.com.br/fipe/api/v1/{tipo}/marcas/{id}/modelos`
  - `GET https://parallelum.com.br/fipe/api/v1/{tipo}/marcas/{id}/modelos/{id}/anos`
  - `GET https://parallelum.com.br/fipe/api/v1/{tipo}/marcas/{id}/modelos/{id}/anos/{id}`

## Stack

- **Angular 22.3.4** (Standalone Components, Signals, `@if`/`@for`, `HttpClient`, Lazy Routes)
- **TypeScript 6** (modo estrito)
- **Vitest 5** + **jsdom** (`@angular/build:unit-test`, com `HttpTestingController` nos testes)
- **ESLint** com `angular-eslint`
- **GitHub Actions** (CI em Node 22 com lint, testes e build)

## Estrutura do Projeto

```text
src/app/
├── components/
│   ├── searchable-select/   # Seletor pesquisável reutilizável e acessível
│   └── vehicle-card/        # Cartão de resultado com preço e detalhes FIPE
├── models/
│   └── fipe.models.ts       # Interfaces e utilitários de preço BRL
├── pages/
│   ├── consulta-page/       # Consulta em cascata + resumo rápido
│   ├── comparar-page/       # Comparador lado a lado (até 3 veículos)
│   └── historico-page/      # Histórico salvo com busca e filtros
└── services/
    ├── fipe-api.service.ts  # Integração com a Parallelum FIPE API
    └── fipe-state.service.ts # Estado reativo com Signals e localStorage
```

## Como Executar

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm start

# Rodar lint
npm run lint

# Rodar testes unitários e de componente
npm test

# Gerar build de produção
npm run build
```
