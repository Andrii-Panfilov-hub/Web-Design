import { Router } from "./core/router.js";
import { DetailsView } from "./views/details-view.js";
import "./components/mobile-menu.js";

const view = new DetailsView(
  document.querySelector(".course-details")
);

const router = new Router(route => {
  if (route.name === "item") {
    view.load(route.id);
  } else if (route.name === "list") {
    window.location.href = "list.html#/list";
  } else {
    view.showNotFound();
  }
}, "#/item/1");

router.start();