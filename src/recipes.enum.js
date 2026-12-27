// Ingredient units. The keys are stored in data/recipes.data.json; the values are
// the Turkish labels that are added to GET responses (as `unitLabel`).
const UNIT = Object.freeze({
  TABLESPOON: 'yemek kaşığı',
  TEASPOON: 'tatlı kaşığı',
  CUP: 'su bardağı',
  PIECE: 'adet',
  CLOVE: 'diş',
  GRAM: 'gr',
  PACK: 'paket',
});

const UNIT_KEYS = Object.freeze(Object.keys(UNIT));

// Turkish label (lowercased) -> enum key, so requests may send either form.
const UNIT_BY_LABEL = Object.freeze(
  Object.entries(UNIT).reduce((map, [key, label]) => {
    map[label.toLocaleLowerCase('tr-TR')] = key;
    return map;
  }, {})
);

function isUnitKey(value) {
  return typeof value === 'string' && Object.hasOwn(UNIT, value);
}

// Resolves an enum key or a Turkish label to the enum key, or null if unknown.
function toUnitKey(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();

  if (isUnitKey(trimmed)) {
    return trimmed;
  }

  const upper = trimmed.toUpperCase();
  if (isUnitKey(upper)) {
    return upper;
  }

  return UNIT_BY_LABEL[trimmed.toLocaleLowerCase('tr-TR')] ?? null;
}

// Turkish label for a stored enum key (null for ingredients without a unit).
function getUnitLabel(unit) {
  return isUnitKey(unit) ? UNIT[unit] : null;
}

// Adds the Turkish label of each unit to the response without changing the
// stored enum value.
function enrichRecipe(recipe) {
  return {
    ...recipe,
    ingredients: recipe.ingredients.map((ingredient) => ({
      ...ingredient,
      unitLabel: getUnitLabel(ingredient.unit),
    })),
  };
}

module.exports = { UNIT, UNIT_KEYS, isUnitKey, toUnitKey, getUnitLabel, enrichRecipe };
