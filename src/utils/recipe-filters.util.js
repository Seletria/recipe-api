function normalize(value) {
  return String(value).toLocaleLowerCase('tr-TR').trim();
}

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}

// main keeps ingredients as strings; the structured branch stores objects.
function ingredientName(ingredient) {
  return typeof ingredient === 'string' ? ingredient : ingredient?.name ?? '';
}

const recipeFilters = {
  category: (recipe, value) => normalize(recipe.category) === normalize(value),
  difficulty: (recipe, value) => normalize(recipe.difficulty) === normalize(value),
  ingredient: (recipe, value) =>
    recipe.ingredients.some((ingredient) =>
      normalize(ingredientName(ingredient)).includes(normalize(value))
    ),
  search: (recipe, value) => normalize(recipe.name).includes(normalize(value)),
  maxDuration: (recipe, value) => recipe.duration <= Number(value),
};

function applyRecipeFilters(recipes, query) {
  return Object.entries(recipeFilters).reduce(
    (filtered, [key, matches]) =>
      hasValue(query[key]) ? filtered.filter((recipe) => matches(recipe, query[key])) : filtered,
    recipes
  );
}

module.exports = { normalize, hasValue, recipeFilters, applyRecipeFilters };
