const express = require('express');
const { readRecipes } = require('../utils/file');

const router = express.Router();

router.get('/', (req, res) => {
  const recipes = readRecipes();
  res.json(recipes);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const recipes = readRecipes();

  const recipe = recipes.find((r) => r.id === id);

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  res.json(recipe);
});

module.exports = router;