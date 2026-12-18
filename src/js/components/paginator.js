export class Paginator {
  constructor(root, onChange) {
    this.root = root;
    this.onChange = onChange;
  }

  createButton(text, target, disabled = false, active = false) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = text;
    button.disabled = disabled;

    if (active) {
      button.setAttribute("aria-current", "page");
    }

    button.addEventListener("click", () => {
      if (!active) {
        this.onChange(target);
      }
    });

    return button;
  }

  clear() {
    this.root.replaceChildren();
  }

  render(page, total, limit) {
    this.clear();

    const pages = Math.ceil(total / limit);

    if (pages <= 1) {
      return;
    }

    this.root.append(
      this.createButton("Previous", page - 1, page === 1)
    );

    for (let number = 1; number <= pages; number++) {
      this.root.append(
        this.createButton(number, number, false, number === page)
      );
    }

    this.root.append(
      this.createButton("Next", page + 1, page === pages)
    );
  }
}