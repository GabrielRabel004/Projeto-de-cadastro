# Sistema de Gerenciamento de Competicao

Este projeto e uma aplicacao full stack para cadastro e acompanhamento de participantes em uma competicao. Hoje ele possui um backend em Node.js com MongoDB e um frontend visual completo para inscricao, leitura administrativa e exportacao de dados.

## O que o sistema faz

O sistema permite:

- Cadastrar participantes com nome, peso, altura, genero, km percorrido e km cadastrado
- Armazenar os registros em banco de dados MongoDB
- Listar todos os participantes pela API
- Exportar os dados para uma planilha Excel
- Usar um painel visual com formulario, metricas, busca e grade administrativa

## Alteracoes mais recentes

As ultimas alteracoes aplicadas no projeto foram:

- Criacao do frontend completo em `frontend/`
- Tela visual unica com identidade, hero, painel de controle e layout responsivo
- Formulario de inscricao conectado ao endpoint `POST /participantes`
- Grade administrativa conectada ao endpoint `GET /participantes`
- Botao de exportacao conectado ao endpoint `GET /participantes/excel`
- Cards de metricas com leitura de participantes, media de distancias e taxa de meta batida
- Busca local por nome, genero e referencia do participante
- Preview ao vivo dos dados digitados no formulario
- Backend ajustado para servir o frontend direto pela rota `/`

## Estrutura principal

```text
Sistema/
  backend/
    src/
      app.js
      config/db.js
      controllers/participanteController.js
      models/Participante.js
      routes/participanteRoutes.js
  frontend/
    index.html
    src/
      app.js
      styles.css
      components/
      pages/
      services/
      utils/
```

## Tecnologias utilizadas

- JavaScript
- Node.js
- Express.js
- MongoDB
- Mongoose
- ExcelJS
- HTML, CSS e JavaScript modular no frontend

## Rotas da API

- `GET /` abre o frontend do sistema
- `POST /participantes` cria um participante
- `GET /participantes` lista os participantes
- `GET /participantes/excel` gera e baixa a planilha Excel

## Passo a passo para usar o projeto

1. Abra o projeto em `C:\Users\gabri\OneDrive\Desktop\00\Sistema`.

2. Entre na pasta `backend`.

3. Instale as dependencias com:

```bash
npm install
```

4. Crie ou edite o arquivo `.env` na raiz do projeto com a conexao do MongoDB:

```env
MONGO_URI=sua_string_de_conexao_mongodb
PORT=3000
```

5. Inicie o backend:

```bash
npm run dev
```

6. Abra o navegador em:

```text
http://localhost:3000
```

7. Preencha o formulario para cadastrar participantes.

8. Use a grade administrativa para consultar os registros cadastrados.

9. Clique em `Exportar Excel` para baixar a planilha com os participantes.

## Observacoes

- O frontend e servido pelo proprio backend, entao nao precisa subir outro servidor separado para a interface.
- Se o MongoDB nao estiver configurado corretamente no `.env`, o sistema nao conseguira iniciar.
- O arquivo de exportacao e gerado dinamicamente a partir dos dados salvos no banco.

## Objetivo do projeto

O projeto foi construido para simular um fluxo real de coleta, armazenamento, leitura e exportacao de dados, com uma arquitetura organizada e pronta para evolucao.
