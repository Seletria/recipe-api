const express = require('express');
const { readRecipes, writeRecipes } = require('../utils/file');
const validateRecipe = require('../middleware/validation');
const router = express.Router();

function normalize(text) {
  return String(text).toLocaleLowerCase('tr-TR').trim();
}

router.get('/', (req, res) => {
  const { category, difficulty, ingredient, search } = req.query;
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