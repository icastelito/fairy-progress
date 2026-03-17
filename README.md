# Fairy Progress

Tracker de leitura de livros com tema mágico. Cadastre livros, registre o progresso diário por páginas e acompanhe a evolução em um gráfico de linha.

## Funcionalidades

- Cadastrar livros com total de páginas e página inicial
- Registrar a página atual a cada sessão de leitura
- Barra de progresso com tier visual (lua → broto → coração → estrela → coroa)
- Gráfico de páginas lidas por dia (Chart.js)
- Exportar e importar backup em JSON
- Dados persistidos no `localStorage`

## Stack

- [Vue 3](https://vuejs.org/) + Composition API
- TypeScript
- Vite
- [Chart.js](https://www.chartjs.org/) via vue-chartjs
- Font Awesome (ícones)

## Como rodar

```sh
npm install
npm run dev
```

Para build de produção:
npm run build

```

```
