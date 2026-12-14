const express = require('express');
const { readRecipes, writeRecipes } = require('../utils/file.util');
const validateRecipe = require('../middleware/validation.middleware');
const router = express.Router();

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function normalize(text) {
  return String(text).toLocaleLowerCase('tr-TR').trim();
}

function parsePagination(query) {
  const page = query.page === undefined ? DEFAULT_PAGE : Number(query.page);
  const limit = query.limit === undefined ? DEFAULT_LIMIT : Number(query.limit);
  const errors = [];

  if (!Number.isInteger(page) || page < 1) {
    errors.push('page must be a positive integer');
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    errors.push(`limit must be an integer between 1 and ${MAX_LIMIT}`);
  }

  return { page, limit, errors };
}

router.get('/', (req, res) => {
  const { category, difficulty, ingredient, search, maxDuration } = req.query;
  const { page, limit, errors } = parsePagination(req.query);

  if (maxDuration !== undefined) {
    const max = Number(maxDuration);
    if (!Number.isInteger(max) || max < 1) {
      errors.push('maxDuration must be a positive integer');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  let recipes = readRecipes();

  if (category) {
    recipes = recipes.filter((r) => normalize(r.category) === normalize(category));
  }

  if (difficulty) {
    recipes = recipes.filter((r) => r.difficulty === String(difficulty).toLowerCase());
  }

  if (ingredient) {
    const term = normalize(ingredient);
    recipes = recipes.filter((r) => r.ingredients.some((i) => normalize(i).includes(term)));
  }

  if (search) {
    const term = normalize(search);
    recipes = recipes.filter((r) => normalize(r.name).includes(term));
  }

  if (maxDuration) {
    const max = Number(maxDuration);
    recipes = recipes.filter((r) => r.duration <= max);
  }

  const total = recipes.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = recipes.slice(start, start + limit);

  res.json({ data, meta: { page, limit, total, totalPages } });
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

router.post('/', validateRecipe, (req, res) => {
  const { name, category, duration, difficulty, ingredients } = req.body;
  const recipes = readRecipes();

  const newRecipe = {
    id: recipes.length > 0 ? Math.max(...recipes.map((r) => r.id)) + 1 : 1,
    name: name.trim(),
    category: category.trim(),
    duration,
    difficulty,
    ingredients: ingredients.map((i) => i.trim()),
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
    ingredients: ingredients.map((i) => i.trim()),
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

module.exports = router;