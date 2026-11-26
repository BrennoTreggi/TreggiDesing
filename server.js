'use strict';

const express = require('express');
const path = require('path');

const app = express();
const publicDirectory = __dirname;
const routes = ['/', '/inicio', '/orcamento', '/portfolio', '/sobre'];

app.use(express.static(publicDirectory));
app.get(routes, (req, res) => {
  res.sendFile(path.join(publicDirectory, 'index.html'));
});

app.use((req, res) => {
  res.status(404).send('Página não encontrada.');
});

const port = process.env.PORT || 3000;
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Treggi Design disponível em http://localhost:${port}`);
  console.log(`Portfólio: http://localhost:${port}/portfolio`);
  console.log(`Sobre mim: http://localhost:${port}/sobre`);
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Erro: a porta ${port} já está em uso.`);
  } else {
    console.error('Erro ao iniciar o servidor:', error);
  }

  process.exitCode = 1;
});
