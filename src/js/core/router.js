export class Router {
  constructor(onRoute, defaultHash = "#/list") {
    this.onRoute = onRoute;
    this.defaultHash = defaultHash;
  }

  read() {
    const hash = window.location.hash || this.defaultHash;

    if (hash === "#/list") {
      return { name: "list" };
    }

    const match = hash.match(/^#\/item\/([1-9]\d*)$/);

    if (match) {
      return {
        name: "item",
        id: match[1]
      };
    }

    return { name: "not-found" };
  }

  focusMain() {
    const main = document.querySelector("main:not([hidden])");

    if (main) {
      main.setAttribute("tabindex", "-1");
      main.focus();
    }
  }

  start() {
    if (!window.location.hash) {
      window.history.replaceState(null, "", this.defaultHash);
    }

    window.addEventListener("hashchange", () => {
      this.onRoute(this.read());
      this.focusMain();
    });

    document.querySelector(".skip-link")?.addEventListener("click", event => {
      event.preventDefault();
      this.focusMain();
    });

    this.onRoute(this.read());
  }
}