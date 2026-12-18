# Course School

Online IT Courses Catalog — Web Technologies and Web Design.

**Student:** Andrii Panfilov, KN-41  
**Topic:** 5 — Online IT Courses Catalog  
**Laboratory work:** 1–4

## Project overview

Course School is a responsive educational website for browsing online IT courses,
viewing course information and submitting demo enrollment requests.

The project was developed incrementally throughout four laboratory works.

- Lab 1: desktop and mobile interface design in Figma.
- Lab 2: semantic HTML, accessible forms, EJS templates and responsive images.
- Lab 3: SCSS, BEM, reusable components and responsive layout.
- Lab 4: JavaScript interactivity, REST API integration and client-side logic.

## Technology stack

- HTML5 and EJS
- SCSS with 7-1 architecture and BEM
- Vanilla JavaScript (ES modules)
- Vite
- Axios
- JSON Server 0.17.4
- ESLint and Stylelint
- Inter and Lora fonts

No UI frameworks are used.

## Application pages

| Page | Description |
|---|---|
| Home | Introduction, course categories and popular courses |
| Courses | Catalog with search, filters, sorting and pagination |
| Course details | Description, instructor, curriculum, reviews and likes |
| Enrollment | Course selection and validated enrollment form |

## Quick start

Install the project dependencies:

```bash
npm ci
```

Start the frontend and API together:

```bash
npm run dev:vite
```

Application: http://localhost:5173

API: http://localhost:5174

Alternatively, start the servers separately.

Terminal 1:

```bash
npm run api
```

Terminal 2:

```bash
npm exec -- vite
```

On Windows PowerShell, `npm.cmd` can be used instead of `npm`.

## Production build

```bash
npm run build:vite
```

The production build runs ESLint and Stylelint before compiling the application.
The generated files are stored in the `dist/` directory.

To preview the production build, start the API:

```bash
npm run api
```

In another terminal:

```bash
npm run preview:vite
```

Production preview: http://localhost:4173

The local API must be running for the complete functionality.
A static deployment alone does not provide the JSON Server backend.

## Implemented functionality

### Required functionality

- REST API integration through Axios.
- HttpClient, ItemService, ListView and Paginator classes.
- Dynamic course cards based on a reusable EJS template.
- DOM-based rendering of course information.
- Server-side search, category and level filtering.
- Free and paid course filters.
- Sorting by price, popularity, rating and publication date.
- Server-side pagination using the X-Total-Count response header.
- URL-based filter state and browser history navigation.
- Dynamic enrollment form.
- Constraint Validation API with custom error messages.
- Enrollment requests submitted through POST.
- Form draft persistence using localStorage.

### Additional functionality

- Search debounce of 300 ms.
- Request cancellation using AbortController.
- In-memory request cache with a TTL of 30 seconds.
- Cache invalidation after successful POST and PATCH requests.
- Loading, error and empty interface states.
- Retry action after loading errors.
- Hash routing with list, details and not-found routes.
- Responsive mobile navigation.
- Keyboard focus management during route navigation.
- Validation of filter parameters received from the URL.

### Bonus functionality

- Optimistic course likes.
- Immediate counter update before the server responds.
- Rollback and error notification if the request fails.
- Browser-local persistence of liked courses.

## Styling and responsive design

The application uses SCSS with the 7-1 architecture and BEM methodology.

Responsive layouts are implemented using custom grid and flexbox mixins,
with breakpoints at 360, 768 and 1280 pixels.

Additional styling features include:

- Reusable design tokens and SCSS functions.
- Responsive WebP and JPEG images.
- CSS transitions and keyframe animations.
- Utility classes.
- Print styles.
- Keyboard focus states.
- Support for reduced motion preferences.

Shared HTML elements are implemented through EJS partials.
Course cards are rendered by cloning an HTML template and filling it
with data received from the API.

English localization is prepared using data attributes and a JSON dictionary.

## API structure

The mock API uses `api/db.json` and `api/routes.json`.

| Collection | Initial records | Description |
|---|---:|---|
| t5_courses | 30 | Available courses |
| t5_instructors | 8 | Course instructors |
| t5_categories | 4 | Course categories |
| t5_reviews | 6 | Course reviews |
| t5_enrollments | 0 | Enrollment requests |

### Main endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /topic5/courses | Course catalog |
| GET | /topic5/courses/:id | Course details |
| GET | /topic5/categories | Categories |
| GET | /topic5/instructors | Instructors |
| GET | /topic5/courses/:id/reviews | Course reviews |
| POST | /topic5/enrollments | Enrollment creation |
| PATCH | /topic5/courses/:id | Course likes update |

Example of a paginated request:

```text
GET /topic5/courses?_page=1&_limit=6
```

Example of a search request:

```text
GET /topic5/courses?q=python
```

Example of sorting:

```text
GET /topic5/courses?_sort=price&_order=asc
```

Example of filtering free courses:

```text
GET /topic5/courses?price=0
```

See [API documentation](./api/API_MAP.md).

### API configuration

The default API URL is:

```text
http://localhost:5174
```

An alternative API address can be configured using the
`VITE_API_URL` environment variable.

## Project structure

```text
api/
  db.json
  routes.json
  API_MAP.md

src/
  assets/
    img/

  i18n/
    en.json

  partials/
    header.ejs
    footer.ejs
    card.ejs
    course-details.ejs

  styles/
    abstracts/
    base/
    components/
    layout/
    pages/
    themes/
    vendors/
    main.scss

  js/
    api/
      http.js
      endpoints.js

    components/
      course-card.js
      paginator.js
      like-button.js
      mobile-menu.js

    core/
      course-images.js
      router.js
      utils.js

    services/
      item-service.js

    views/
      list-view.js
      details-view.js

    main.js
    home-page.js
    details-page.js
    enrollment-page.js

  index.html
  list.html
  details.html
  form.html

.gitignore
.stylelintrc.json
eslint.config.js
vite.config.js
package.json
package-lock.json
README.md
DEVLOG.md
Prompts.md
```

## Code quality

JavaScript validation:

```bash
npm run lint
```

SCSS validation:

```bash
npm run lint:styles
```

Production build:

```bash
npm run build:vite
```

## Conclusion

Course School combines responsive interface design, semantic HTML,
modular SCSS and JavaScript with REST API integration.

The project includes a dynamic course catalog, filtering, sorting,
pagination, detailed course pages, enrollment validation, caching
and optimistic interface updates.