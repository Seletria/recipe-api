const express = require('express');
const app = express();
const logger = require('./middleware/logger.middleware');
const recipesRouter = require('./routes/recipes.route');
const errorHandler = require('./middleware/errorHandler.middleware');

app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.json({ message: 'Recipe api is running' });
});

app.use('/recipes', recipesRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;