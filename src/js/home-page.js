import { itemService } from "./services/item-service.js";
import { createCourseCard } from "./components/course-card.js";
import { el } from "./core/utils.js";
import "./components/mobile-menu.js";

const list = document.querySelector(".courses-preview__list");
const status = document.querySelector("#popular-status");

function showStatus(message, retry) {
  status.textContent = message;
  status.hidden = !message;

  if (retry) {
    const button = el("button", {
      type: "button",
      textContent: "Retry"
    });

    button.addEventListener("click", retry);

    status.append(" ", button);
  }
}

async function loadPopularCourses() {
  list.replaceChildren();
  list.setAttribute("aria-busy", "true");

  showStatus("Loading courses...");

  try {
    const result = await itemService.list({
      page: 1,
      limit: 3,
      sort: "popular"
    });

    if (result.items.length === 0) {
      showStatus("No courses available.");
      return;
    }

    result.items.forEach(course => {
      const item = el("li");

      item.append(createCourseCard(course, {
        linkPrefix: "list.html#/item/",
        sizes: "(min-width: 1280px) 384px, (min-width: 768px) 45vw, calc(100vw - 32px)"
      }));

      list.append(item);
    });

    showStatus("");
  } catch {
    showStatus("Could not load courses.", loadPopularCourses);
  } finally {
    list.setAttribute("aria-busy", "false");
  }
}

loadPopularCourses();