const button = document.querySelector(".header__burger");
const navigation = document.querySelector("#main-navigation");

const desktop = window.matchMedia("(min-width: 768px)");

function setMenu(open) {
  const mobile = !desktop.matches;

  button.hidden = !mobile;
  navigation.hidden = mobile && !open;

  button.setAttribute("aria-expanded", String(mobile && open));
  button.setAttribute("aria-label", mobile && open ? "Close menu" : "Open menu");
}

button.addEventListener("click", () => {
  const open = button.getAttribute("aria-expanded") === "true";

  setMenu(!open);
});

desktop.addEventListener("change", () => {
  setMenu(false);
});

navigation.addEventListener("click", event => {
  if (!desktop.matches && event.target.closest("a")) {
    setMenu(false);
  }
});

document.addEventListener("keydown", event => {
  if (
    event.key === "Escape" &&
    button.getAttribute("aria-expanded") === "true"
  ) {
    setMenu(false);

    button.focus();
  }
});

setMenu(false);