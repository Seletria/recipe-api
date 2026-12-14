const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '..', '..', 'data', 'recipes.data.json');

function readRecipes() {
  if (!fs.existsSync(dataPath)) {
    return [];
  }

  const content = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(content);
}

function writeRecipes(recipes) {
  fs.writeFileSync(dataPath, JSON.stringify(recipes, null, 2), 'utf-8');
}

module.exports = { readRecipes, writeRecipes };
