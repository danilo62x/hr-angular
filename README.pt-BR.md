# RH / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de RH em Angular 19 + Tailwind: site de carreiras com vagas, e área autenticada com dashboard (headcount, turnover, absenteísmo, custo de folha), funcionários, recrutamento (ATS kanban de candidatos), ponto e jornada, férias e ausências, folha e configurações. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Recrutamento (ATS): kanban de candidatos por etapa
- Funcionários com perfil, departamentos e filtros
- Ponto/jornada, férias e ausências com aprovação
- Dashboard: headcount, turnover, absenteísmo, folha
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Vagas: Carreiras e candidatura
- Recrutamento: Kanban ATS de candidatos
- Funcionários: Perfil e departamentos
- Dashboard: Headcount e turnover

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `rh@empresa.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, hr, layout, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/hr-react
- Vue 3: https://github.com/danilo62x/hr-vue3
- Laravel 11: https://github.com/danilo62x/hr-laravel
- HTML estático: https://github.com/danilo62x/hr-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
