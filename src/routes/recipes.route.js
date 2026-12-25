const express = require('express');
const { readRecipes, writeRecipes } = require('../utils/file.util');
const { applyRecipeFilters } = require('../utils/recipe-filters.util');
const { parseListQuery, paginate } = require('../utils/pagination.util');
const { enrichRecipe, toUnitKey } = require('../recipes.enum');
const validateRecipe = require('../middleware/validation.middleware');
const router = express.Router();

router.get('/', (req, res) => {
  const { page, limit, errors } = parseListQuery(req.query);

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const filtered = applyRecipeFilters(readRecipes(), req.query);
  const { data, meta } = paginate(filtered, page, limit);

  res.json({ data: data.map(enrichRecipe), meta });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const recipes = readRecipes();

  const recipe = recipes.find((r) => r.id === id);

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  res.json(enrichRecipe(recipe));
});

router.post('/', validateRecipe, (req, res) => {
  const { name, category, duration, difficulty, ingredients } = req.body;
  const recipes = readRecipes();

  const newRecipe = {
    id: recipes.length > 0 ? Math.max(...recipes.map((r) => r.id)) + 1 : 1,
    name: name.trim(),
    category: category.trim(),
    duration,
    difficulty,
    ingredients: normalizeIngredients(ingredients),
    createdAt: new Date().toISOString(),
  }

  recipes.push(newRecipe);
  writeRecipes(recipes);

  res.status(201).json(newRecipe);
});

router.put('/:id', validateRecipe, (req, res) => {
  const id = Number(req.params.id);
  const recipes = readRecipes();
  const index = recipes.findIndex((r) => r.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  const { name, category, duration, difficulty, ingredients } = req.body;

  const updateRecipe = {
    ...recipes[index],
    name: name.trim(),
    category: category.trim(),
    duration,
    difficulty,
    ingredients: normalizeIngredients(ingredients),
    updatedAt: new Date().toISOString(),
  }

  recipes[index] = updateRecipe;
  writeRecipes(recipes);

  res.json(updateRecipe);
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const recipes = readRecipes();
  const index = recipes.findIndex((r) => r.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  recipes.splice(index, 1);
  writeRecipes(recipes);

  res.status(204).send();
});

function normalizeIngredients(ingredients) {
  return ingredients.map(({ name, quantity, unit }) => ({
    name: name.trim(),
    quantity,
    unit: unit === null ? null : toUnitKey(unit),
  }));
}

module.exports = router;