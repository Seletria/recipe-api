const express = require('express');
const app = express();
const recipesRouter = require('./routes/recipes');

app.use(express.json());
// app.use(logger);

app.get('/', (req, res) => {
  res.json({ mesaj: 'Recipy api is running' });
});

app.use('/recipes', recipesRouter);

app.use((req, res) => {
  res.status(404).json({ hata: 'Route bulunamadı' });
});

module.exports = app;