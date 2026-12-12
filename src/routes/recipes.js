const express = require('express');
const { readRecipes } = require('../utils/file');

const router = express.Router();

router.get('/', (req, res) => {
  const recipes = readRecipes();
  res.json(recipes);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  res.json({ id });
});

module.exports = router;