# Recipe API — Project Overview

## 1. Purpose

Recipe API is a REST API for storing and browsing a personal recipe collection. It was built as the final project of the backend week of the software internship at Persona, putting the week's topics into practice: Node.js fundamentals, Express.js, REST API design, routing, middleware, CRUD operations, and JSON data handling.

Project goals:

- Provide full CRUD endpoints for recipes.
- Persist recipe data in a JSON file using Node.js's `fs` module.
- Validate `POST` and `PUT` requests with middleware.
- Return appropriate HTTP status codes and JSON errors.
- Support filtering, search, and pagination through query parameters.

## 2. Scenario

A client, such as a recipe web page or an API tool like Postman, uses the API to manage a recipe book. A typical flow is:

1. **Add a recipe.** The client sends `POST /recipes`. The API validates the request, normalizes ingredient units, saves the recipe, and responds with `201 Created`.
2. **Browse and filter.** For example, `GET /recipes?difficulty=easy&maxDuration=40` returns easy recipes that take 40 minutes or less.
3. **Search.** `?search=içli` looks in recipe names and `?ingredient=soğan` looks in ingredient names. Turkish letters and letter case are handled correctly.
4. **Open a recipe.** `GET /recipes/:id` returns the recipe, or `404` if it does not exist.
5. **Replace or remove a recipe.** `PUT /recipes/:id` replaces its editable fields; `DELETE /recipes/:id` removes it.

Invalid request bodies, such as a missing name, an unknown difficulty, or malformed JSON, are not stored. The client receives a JSON `400` response with an error description.

## 3. System summary

**Technology:** Node.js (18.11 or later), Express 5, and dotenv. There is no database; recipe data is stored in `data/recipes.data.json`.

### Structure

| Part | File | Responsibility |
| --- | --- | --- |
| App | `src/app.js` | Configures JSON parsing, request logging, routes, and error handling |
| Server | `src/server.js` | Loads `.env` and starts the server (port 3000 by default) |
| Routes | `src/routes/recipes.route.js` | Implements recipe endpoints |
| Logger | `src/middleware/logger.middleware.js` | Logs each request's method, URL, status, and duration |
| Validation | `src/middleware/validation.middleware.js` | Validates `POST` and `PUT` request bodies |
| Error handler | `src/middleware/errorHandler.middleware.js` | Returns malformed JSON as `400` and unexpected errors as `500` without exposing internal details |
| File helper | `src/utils/file.util.js` | Reads and writes the JSON data file |
| Filtering | `src/utils/recipe-filters.util.js` | Applies recipe list filters |
| Pagination | `src/utils/pagination.util.js` | Validates list parameters and paginates results |
| Ingredient units | `src/recipes.enum.js` | Maps unit enum keys to Turkish labels |
| Data | `data/recipes.data.json` | Stores recipes |

Requests pass through the JSON parser and logger before reaching the route. For `POST` and `PUT`, validation runs before the route handler. The route reads or writes the data file and sends the response; errors are handled by the central error handler.

### Endpoints

| Method | Path | Description | Success |
| --- | --- | --- | --- |
| GET | `/` | Health check | 200 |
| GET | `/recipes` | List recipes with optional filters and pagination | 200 |
| GET | `/recipes/:id` | Get one recipe | 200 |
| POST | `/recipes` | Create a recipe | 201 |
| PUT | `/recipes/:id` | Replace a recipe | 200 |
| DELETE | `/recipes/:id` | Delete a recipe | 204 |

### Data model

A recipe has `id`, `name` (2-50 characters), `category`, `duration` (positive integer, in minutes), `difficulty` (`easy`, `medium`, or `hard`), `ingredients` (a non-empty list of structured objects), and `createdAt`. Updated recipes also have `updatedAt`. The server generates `id` and `createdAt`.

Each ingredient has a `name` (at least two characters), `quantity` (a positive number or `null`), and `unit`. A unit can be supplied as an enum key or its Turkish label; the API stores the enum key. The GET endpoints add a `unitLabel` field to each ingredient in their responses.

### Main behaviors

- **Filtering:** `category`, `difficulty`, `ingredient`, `search`, and `maxDuration` can be combined. A recipe must match all supplied filters. Category, difficulty, and text matching ignore letter case and use Turkish-aware normalization.
- **Pagination:** `page` defaults to `1`; `limit` defaults to `10` and cannot exceed `100`. The response shape is `{ data, meta }`, and `meta.total` counts recipes after filtering.
- **Validation:** body validation returns all detected problems together in a `400` response with a `details` list. Invalid pagination and `maxDuration` values also return `400`.
- **Errors:** responses are JSON. The API returns `400` for invalid input, `404` for a missing recipe or route, and `500` for unexpected errors.
- **Health check:** `GET /` returns a short message confirming that the API is running.

## 4. Running the project

```bash
git clone https://github.com/Seletria/recipe-api.git
cd recipe-api
npm install
npm start
```

The API is then available at `http://localhost:3000`. The [README](./README.md) documents the endpoints and includes `curl` examples.

## 5. Limitations and next steps

- New IDs are generated as the highest existing ID plus one. If the recipe with the highest ID is deleted, its ID may be reused.
- File storage is synchronous and has no locking, so it is not suitable for many concurrent users.
- Automated tests and authentication have not been added yet.
- Possible next steps include automated tests (for example, Jest and Supertest) and migrating storage to a database such as SQLite.
