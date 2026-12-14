# Recipe API

A small REST API for managing recipes, built with Node.js and Express. Recipes are stored in a JSON file, so no database is needed.

## Features

- Full CRUD for recipes (create, read, update, delete)
- Filtering and search by category, difficulty, ingredient, name and maximum duration
- Pagination
- Request validation with clear error messages
- Persistent storage in a JSON file using the `fs` module
- Request logging and centralized error handling

## Tech stack

- Node.js (18.11 or later)
- Express 5
- dotenv

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18.11 or later (needed for `node --watch`)
- npm (comes with Node.js)

### Installation

```bash
git clone https://github.com/Seletria/recipe-api.git
cd recipe-api
npm install
```

### Configuration (optional)

The server runs on port `3000` by default. To use a different port, create a `.env` file in the project root:

```
PORT=3000
```

The `.env` file is not committed to Git.

### Running the server

```bash
npm start
```

For development, `npm run dev` restarts the server automatically when a file changes.

The API is now available at `http://localhost:3000`. To check that it works:

```bash
curl http://localhost:3000/
```

You should get `{"message":"Recipe api is running"}`.

## Project structure

```
recipe-api/
├── src/
│   ├── app.js                           # Express app: middleware and routes
│   ├── server.js                        # Starts the server
│   ├── routes/
│   │   └── recipes.route.js             # /recipes endpoints
│   ├── middleware/
│   │   ├── logger.middleware.js         # Logs every request
│   │   ├── validation.middleware.js     # Validates POST and PUT bodies
│   │   └── errorHandler.middleware.js   # Central error handler
│   └── utils/
│       ├── file.util.js                 # Reads and writes the JSON file
│       ├── pagination.util.js           # Parses paging and paginates results
│       └── recipe-filters.util.js       # Applies recipe list filters
├── data/
│   └── recipes.data.json                # Recipe data
├── .gitignore
├── package.json
└── README.md
```

## API reference

### Endpoints

| Method | Path            | Description                              | Success status |
| ------ | --------------- | ---------------------------------------- | -------------- |
| GET    | `/`             | Health check                             | 200            |
| GET    | `/recipes`      | List recipes (with filtering and paging) | 200            |
| GET    | `/recipes/:id`  | Get one recipe                           | 200            |
| POST   | `/recipes`      | Create a recipe                          | 201            |
| PUT    | `/recipes/:id`  | Replace a recipe                         | 200            |
| DELETE | `/recipes/:id`  | Delete a recipe                          | 204            |

### The recipe object

```json
{
  "id": 1,
  "name": "Menemen",
  "category": "Kahvaltı",
  "duration": 20,
  "difficulty": "easy",
  "ingredients": [
    { "name": "domates", "quantity": 2, "unit": "PIECE", "unitLabel": "adet" },
    { "name": "yumurta", "quantity": 3, "unit": "PIECE", "unitLabel": "adet" },
    { "name": "Tuz", "quantity": null, "unit": null, "unitLabel": null }
  ],
  "createdAt": "2026-12-13T00:00:00Z"
}
```

`id` and `createdAt` are set by the server. Recipes that were updated also have an `updatedAt` field.

`unit` is stored as an enum key. GET responses also include a `unitLabel` field with the Turkish label of that unit.

### Ingredient units

| Enum key     | Turkish label  |
| ------------ | -------------- |
| `TABLESPOON` | `yemek kaşığı` |
| `TEASPOON`   | `tatlı kaşığı` |
| `CUP`        | `su bardağı`   |
| `PIECE`      | `adet`         |
| `CLOVE`      | `diş`          |
| `GRAM`       | `gr`           |

Requests may send either the enum key or its Turkish label; the API always stores and returns the enum key. Use `null` for ingredients without a measured unit (for example salt).

### List recipes

`GET /recipes`

All query parameters are optional and can be combined. A recipe must match all of the filters you give.

| Parameter     | Description                                                             |
| ------------- | ----------------------------------------------------------------------- |
| `category`    | Exact match, not case sensitive (for example `ana yemek`)               |
| `difficulty`  | `easy`, `medium` or `hard`                                              |
| `ingredient`  | Recipes with an ingredient that contains this text (not case sensitive) |
| `search`      | Recipes whose name contains this text (not case sensitive)              |
| `maxDuration` | Recipes that take this many minutes or less (positive integer)          |
| `page`        | Page number, starting at 1 (default `1`)                                |
| `limit`       | Recipes per page, from 1 to 100 (default `10`)                          |

Filters are applied first, then the result is split into pages. Text matching handles Turkish letters correctly (for example `İÇLİ` matches `içli`).

Response:

```json
{
  "data": [ { "id": 1, "name": "Menemen" } ],
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

`meta.total` is the number of recipes after filtering. If nothing matches, `data` is an empty array and the status is still `200`.

### Create and update recipes

`POST /recipes` creates a recipe. `PUT /recipes/:id` replaces a recipe, so all fields must be sent. The `id` and `createdAt` of the existing recipe are kept, and `updatedAt` is set.

```json
{
  "name": "Menemen",
  "category": "Kahvaltı",
  "duration": 20,
  "difficulty": "easy",
  "ingredients": [
    { "name": "domates", "quantity": 2, "unit": "PIECE" },
    { "name": "yumurta", "quantity": 3, "unit": "PIECE" },
    { "name": "Tuz", "quantity": null, "unit": null }
  ]
}
```

Validation rules:

| Field         | Rule                                                           |
| ------------- | -------------------------------------------------------------- |
| `name`        | Required, 2 to 50 characters (spaces at the ends are ignored)  |
| `category`    | Required, not empty                                            |
| `duration`    | Required, positive integer (minutes)                           |
| `difficulty`  | Required, one of `easy`, `medium`, `hard`                      |
| `ingredients` | Required, non-empty array of objects: `name` (string, at least 2 characters), `quantity` (positive number or `null`) and `unit` (an enum key or its Turkish label, or `null`). `unit` is required when `quantity` is set and must be `null` when `quantity` is `null`. Allowed values are listed in [Ingredient units](#ingredient-units). |

Any `id` or `createdAt` in the request body is ignored.

### Status codes and errors

| Status | When                                                              |
| ------ | ----------------------------------------------------------------- |
| 200    | Successful read or update                                         |
| 201    | Recipe created                                                    |
| 204    | Recipe deleted (no response body)                                 |
| 400    | Invalid body (validation failed or malformed JSON) or invalid query parameter |
| 404    | Recipe or route not found                                         |
| 500    | Unexpected server error                                           |

All errors are returned as JSON.

```json
{ "error": "Recipe not found" }
```

Validation errors list every problem at once:

```json
{
  "error": "Validation failed",
  "details": [
    "name must be between 2 and 50 characters",
    "difficulty must be one of: easy, medium, hard"
  ]
}
```

Other error messages: `Route not found`, `Invalid JSON body`, `Internal server error`.

## Example requests

List easy recipes that take 40 minutes or less:

```bash
curl "http://localhost:3000/recipes?difficulty=easy&maxDuration=40"
```

Search with Turkish characters (use `--data-urlencode` so the letters are encoded correctly):

```bash
curl -G http://localhost:3000/recipes --data-urlencode "search=içli"
```

Get one recipe:

```bash
curl http://localhost:3000/recipes/1
```

Create a recipe:

```bash
curl -X POST http://localhost:3000/recipes \
  -H "Content-Type: application/json" \
  -d '{"name":"Mercimek Çorbası","category":"Çorba","duration":40,"difficulty":"easy","ingredients":[{"name":"kırmızı mercimek","quantity":1,"unit":"CUP"},{"name":"soğan","quantity":1,"unit":"PIECE"},{"name":"Tuz","quantity":null,"unit":null}]}'
```

Update a recipe:

```bash
curl -X PUT http://localhost:3000/recipes/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Menemen","category":"Kahvaltı","duration":25,"difficulty":"medium","ingredients":[{"name":"domates","quantity":2,"unit":"PIECE"},{"name":"yumurta","quantity":3,"unit":"PIECE"},{"name":"Tuz","quantity":null,"unit":null}]}'
```

Delete a recipe (`-i` shows the `204` status):

```bash
curl -i -X DELETE http://localhost:3000/recipes/1
```

## Notes

- Recipes are saved in `data/recipes.data.json`. Changes made through the API are written to this file.
- Every request is logged to the console with its status code and duration, for example `[OK] 200 GET /recipes 3ms`.

## Known limitations and possible improvements

- **Id reuse:** new ids are the highest existing id plus one. If the recipe with the highest id is deleted, the next new recipe gets that id again.
- **File storage:** the JSON file is read and written synchronously, and there is no locking, so it is not meant for many users at the same time. A database would be the next step.
- **Invalid `difficulty` filter:** `?difficulty=super` returns an empty list instead of an error.
- **Ingredients are plain text:** a structured format with `name`, `quantity` and `unit` would allow better searching.
- **No automated tests or authentication yet.** The split between `app.js` and `server.js` makes it easy to add tests with a tool like Jest and Supertest.