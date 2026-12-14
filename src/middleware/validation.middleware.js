const { UNIT_KEYS, toUnitKey } = require('../recipes.enum');

const DIFFICULTIES = ['easy', 'medium', 'hard'];
const NAME_MIN = 2;
const NAME_MAX = 50;
const INGREDIENT_MIN = 2;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateRecipe(req, res, next) {
  const { name, category, duration, difficulty, ingredients } = req.body ?? {};
  const errors = [];

  if (!isNonEmptyString(name)) {
    errors.push('name is required');
  } else if (name.trim().length < NAME_MIN || name.trim().length > NAME_MAX) {
    errors.push(`name must be between ${NAME_MIN} and ${NAME_MAX} characters`);
  }

  if (!isNonEmptyString(category)) {
    errors.push('category is required');
  }

  if (duration === undefined) {
    errors.push('duration is required');
  } else if (!Number.isInteger(duration) || duration <= 0) {
    errors.push('duration must be a positive integer (minutes)');
  }

  if (!DIFFICULTIES.includes(difficulty)) {
    errors.push(`difficulty must be one of: ${DIFFICULTIES.join(', ')}`);
  }

  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    errors.push('ingredients must be a non-empty array');
  } else {
    ingredients.forEach((ingredient, index) => {
      const label = `ingredients[${index}]`;

      if (ingredient === null || typeof ingredient !== 'object' || Array.isArray(ingredient)) {
        errors.push(`${label} must be an object`);
        return;
      }

      const { name: ingredientName, quantity, unit } = ingredient;

      if (!isNonEmptyString(ingredientName) || ingredientName.trim().length < INGREDIENT_MIN) {
        errors.push(`${label}.name must be a string of at least ${INGREDIENT_MIN} characters`);
      }

      if (
        quantity !== null &&
        !(typeof quantity === 'number' && Number.isFinite(quantity) && quantity > 0)
      ) {
        errors.push(`${label}.quantity must be a positive number or null`);
      }

      if (unit !== null && !isNonEmptyString(unit)) {
        errors.push(`${label}.unit must be a non-empty string or null`);
      } else if (quantity === null && unit !== null) {
        errors.push(`${label}.unit must be null when quantity is null`);
      } else if (quantity !== null && unit === null) {
        errors.push(`${label}.unit is required when quantity is set`);
      } else if (quantity !== null && toUnitKey(unit) === null) {
        errors.push(`${label}.unit must be one of: ${UNIT_KEYS.join(', ')}`);
      }
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  next();
}

module.exports = validateRecipe;