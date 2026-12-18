import { itemService } from "./services/item-service.js";
import { ListView } from "./views/list-view.js";
import { Paginator } from "./components/paginator.js";
import { Router } from "./core/router.js";
import { DetailsView } from "./views/details-view.js";
import "./components/mobile-menu.js";

const PAGE_SIZE = 6;

const catalog = document.querySelector(".catalog");
const filterForm = document.querySelector(".filters__form");
const searchForm = document.querySelector(".catalog__controls");
const searchInput = document.querySelector("#search");
const sortInput = document.querySelector("#sort");

const view = new ListView(catalog);

const listMain = document.querySelector(".courses");
const detailsMain = document.querySelector(".course-details");
const detailsView = new DetailsView(detailsMain);

let activeRoute = "";

const paginator = new Paginator(
  document.querySelector(".catalog__pagination"),
  page => navigate({ ...state, page })
);

let categoryMap = null;
let controller = null;
let searchTimer = null;
let state = readUrl();

function readUrl() {
  const params = new URLSearchParams(window.location.search);

  const page = Number(params.get("page")) || 1;
  const sort = params.get("sort") || "popular";

  const validSort = Array.from(sortInput.options)
    .some(option => option.value === sort);

  const filterValues = name => {
    const allowed = [...filterForm.querySelectorAll(`input[name="${name}"]`)]
      .map(input => input.value);

    return [...new Set(params.getAll(name))]
      .filter(value => allowed.includes(value));
  };

  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    search: params.get("q") || "",
    categories: filterValues("category"),
    levels: filterValues("level"),
    prices: filterValues("price"),
    sort: validSort ? sort : "popular"
  };
}

function writeUrl(replace = false) {
  const params = new URLSearchParams();

  if (state.page > 1) {
    params.set("page", state.page);
  }

  if (state.search) {
    params.set("q", state.search);
  }

  state.categories.forEach(value => {
    params.append("category", value);
  });

  state.levels.forEach(value => {
    params.append("level", value);
  });

  state.prices.forEach(value => {
    params.append("price", value);
  });

  if (state.sort !== "popular") {
    params.set("sort", state.sort);
  }

  const url = new URL(window.location.href);

  url.search = params.toString();

  if (url.href !== window.location.href) {
    if (replace) {
      window.history.replaceState(null, "", url);
    } else {
      window.history.pushState(null, "", url);
    }
  }
}

function syncControls() {
  searchInput.value = state.search;
  sortInput.value = state.sort;

  const groups = {
    category: state.categories,
    level: state.levels,
    price: state.prices
  };

  filterForm.querySelectorAll("input[type='checkbox']").forEach(input => {
    input.checked = groups[input.name].includes(input.value);
  });
}

function navigate(nextState, replace = false) {
  clearTimeout(searchTimer);

  state = nextState;

  writeUrl(replace);
  loadCourses();
}

async function loadCourses() {
  controller?.abort();

  const request = new AbortController();

  controller = request;

  const current = state;

  view.showLoading();
  paginator.clear();

  try {
    if (!categoryMap) {
      const categories = await itemService.getCategories();

      categoryMap = new Map(categories.map(category => [
        category.name.toLowerCase().replace(/\s+/g, "-"),
        category.id
      ]));
    }

    if (request.signal.aborted) {
      return;
    }

    const categoryIds = current.categories
      .map(value => categoryMap.get(value))
      .filter(value => value !== undefined);

    const levels = current.levels.map(
      value => value.charAt(0).toUpperCase() + value.slice(1)
    );

    const result = await itemService.list({
      page: current.page,
      limit: PAGE_SIZE,
      search: current.search,
      categories: categoryIds,
      levels,
      price: current.prices.length === 1 ? current.prices[0] : "",
      sort: current.sort
    }, request.signal);

    if (request.signal.aborted) {
      return;
    }

    if (!Number.isFinite(result.total)) {
      throw new Error("Missing pagination information");
    }

    const lastPage = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

    if (current.page > lastPage) {
      navigate({ ...current, page: lastPage }, true);
      return;
    }

    view.render(
      result.items,
      result.total,
      current.page,
      PAGE_SIZE
    );

    paginator.render(current.page, result.total, PAGE_SIZE);
  } catch {
    if (!request.signal.aborted) {
      view.showError(loadCourses);
    }
  }
}

function applySearch() {
  navigate({
    ...state,
    search: searchInput.value.trim(),
    sort: sortInput.value,
    page: 1
  });
}

filterForm.addEventListener("submit", event => {
  event.preventDefault();

  const data = new FormData(filterForm);

  navigate({
    ...state,
    categories: data.getAll("category"),
    levels: data.getAll("level"),
    prices: data.getAll("price"),
    search: searchInput.value.trim(),
    sort: sortInput.value,
    page: 1
  });
});

filterForm.addEventListener("reset", event => {
  event.preventDefault();

  navigate({
    ...state,
    categories: [],
    levels: [],
    prices: [],
    search: searchInput.value.trim(),
    sort: sortInput.value,
    page: 1
  });

  syncControls();
});

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  applySearch();
});

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);

  controller?.abort();

  searchTimer = setTimeout(applySearch, 300);
});

sortInput.addEventListener("change", applySearch);

const router = new Router(route => {
  activeRoute = route.name;

  clearTimeout(searchTimer);

  if (route.name === "list") {
    detailsView.cancel();

    listMain.hidden = false;
    detailsMain.hidden = true;

    document.title = "Courses | Course School";

    state = readUrl();

    syncControls();
    loadCourses();
  } else {
    controller?.abort();

    listMain.hidden = true;
    detailsMain.hidden = false;

    if (route.name === "item") {
      detailsView.load(route.id);
    } else {
      detailsView.showNotFound();
    }
  }

  window.scrollTo(0, 0);
});

window.addEventListener("popstate", () => {
  if (activeRoute !== "list" || router.read().name !== "list") {
    return;
  }

  clearTimeout(searchTimer);

  state = readUrl();

  syncControls();
  loadCourses();
});

router.start();