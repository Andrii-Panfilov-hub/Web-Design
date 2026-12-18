import { el } from "../core/utils.js";
import { createCourseCard } from "../components/course-card.js";

export class ListView {
  constructor(root) {
    this.list = root.querySelector(".catalog__list");
    this.count = root.querySelector(".catalog__count");
    this.status = root.querySelector(".catalog__status");
  }

  showLoading() {
    this.list.replaceChildren();
    this.count.textContent = "";
    this.status.textContent = "Loading courses...";
    this.list.setAttribute("aria-busy", "true");
  }

  showError(retry) {
    this.list.replaceChildren();
    this.count.textContent = "";
    this.status.textContent = "Could not load courses. ";

    const button = el("button", {
      type: "button",
      textContent: "Retry"
    });

    button.addEventListener("click", retry);

    this.status.append(button);
    this.list.setAttribute("aria-busy", "false");
  }

  render(items, total, page, limit) {
    this.list.replaceChildren();
    this.status.textContent = "";
    this.list.setAttribute("aria-busy", "false");

    if (items.length === 0) {
      this.count.textContent = "0 courses found";
      this.status.textContent = "No courses match your search.";
      return;
    }

    const first = (page - 1) * limit + 1;
    const last = first + items.length - 1;

    this.count.textContent =
      `Showing ${first}-${last} of ${total} courses`;

    items.forEach(course => {
      const item = el("li");

      item.append(createCourseCard(course));
      this.list.append(item);
    });
  }
}