import { itemService } from "./services/item-service.js";
import { createCoursePicture } from "./core/course-images.js";
import "./components/mobile-menu.js";

const DRAFT_KEY = "course-school-enrollment-draft";

const form = document.querySelector(".enrollment-form__form");
const fields = [...form.querySelectorAll("input, select")];
const courseSelect = document.querySelector("#course");
const submitButton = form.querySelector("button[type='submit']");
const status = document.querySelector("#enrollment-status");

const summary = document.querySelector("#summary-content");
const placeholder = document.querySelector("#summary-placeholder");
const backLink = document.querySelector(".enrollment__back");

const draftFields = [
  "firstName",
  "lastName",
  "email",
  "course",
  "experience"
];

let courses = [];
let ready = false;
let submitting = false;

function showStatus(message, retry) {
  status.textContent = message;

  if (retry) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = "Retry";
    button.addEventListener("click", retry);

    status.append(" ", button);
  }
}

function setDisabled(disabled) {
  fields.forEach(field => {
    field.disabled = disabled;
  });

  submitButton.disabled = disabled;
}

function selectedCourse() {
  return courses.find(
    course => String(course.id) === courseSelect.value
  );
}

function setSummary(field, value) {
  summary.querySelector(`[data-summary="${field}"]`).textContent = value;
}

function updateSummary() {
  const course = selectedCourse();

  if (!course) {
    summary.hidden = true;
    placeholder.hidden = false;

    backLink.href = "list.html#/list";
    backLink.textContent = "Back to courses";

    return;
  }

  const price = course.price === 0 ? "Free" : `$${course.price}`;

  setSummary("title", course.title);
  setSummary("category", `${course.category} / ${course.level}`);
  setSummary("duration", `${course.hours} hours`);
  setSummary("lessons", course.lessons);
  setSummary("format", course.format);
  setSummary("price", price);
  setSummary("total", price);

  document.querySelector("#summary-picture").replaceChildren(
    createCoursePicture(course, {
      imageClass: "enrollment-summary__image",
      sizes: "(min-width: 1280px) 384px, (min-width: 768px) 45vw, calc(100vw - 32px)",
      width: 400,
      loading: "lazy"
    })
  );

  backLink.href = `list.html#/item/${course.id}`;
  backLink.textContent = "Back to course";

  placeholder.hidden = true;
  summary.hidden = false;
}

function readDraft() {
  try {
    const data = JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}");

    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

function saveDraft() {
  const draft = {};

  draftFields.forEach(name => {
    draft[name] = form.elements.namedItem(name).value;
  });

  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // The form remains available if localStorage is restricted.
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage restrictions do not affect enrollment.
  }
}

function restoreDraft() {
  const draft = readDraft();

  draftFields.forEach(name => {
    if (typeof draft[name] === "string") {
      form.elements.namedItem(name).value = draft[name];
    }
  });

  const params = new URLSearchParams(window.location.search);

  const courseId = [params.get("course"), draft.course].find(id =>
    courses.some(course => String(course.id) === id)
  );

  courseSelect.value = courseId || "";
}

function updateUrl() {
  const url = new URL(window.location.href);

  if (courseSelect.value) {
    url.searchParams.set("course", courseSelect.value);
  } else {
    url.searchParams.delete("course");
  }

  window.history.replaceState(null, "", url);
}

async function loadCourses() {
  setDisabled(true);
  showStatus("Loading courses...");

  try {
    courses = await itemService.getAllCourses();

    courseSelect.replaceChildren();

    const placeholderOption = document.createElement("option");

    placeholderOption.value = "";
    placeholderOption.textContent = "Select a course";

    courseSelect.append(placeholderOption);

    courses.forEach(course => {
      const option = document.createElement("option");

      option.value = String(course.id);
      option.textContent = course.title;

      courseSelect.append(option);
    });

    restoreDraft();
    updateSummary();
    updateUrl();

    ready = true;

    setDisabled(false);
    showStatus("");
  } catch {
    showStatus("Could not load courses.", loadCourses);
  }
}

function validateField(field) {
  field.setCustomValidity("");

  const value = field.value.trim();

  let message = "";

  if (field.type === "checkbox") {
    if (!field.checked) {
      message = "Please confirm that your information is correct.";
    }
  } else if (field.required && !value) {
    message = "This field is required.";
  } else if (field.name === "firstName" || field.name === "lastName") {
    if (value.length < 2 || value.length > 60) {
      message = "Enter between 2 and 60 characters.";
    } else if (!/^\p{L}[\p{L}\p{M} '\u2019-]*$/u.test(value)) {
      message = "Enter a valid name using letters.";
    }
  } else if (field.type === "email" && field.validity.typeMismatch) {
    message = "Enter a valid email address.";
  } else if (field === courseSelect && !selectedCourse()) {
    message = "Please select an available course.";
  }

  if (!message && !field.validity.valid) {
    message = field.validationMessage;
  }

  field.setCustomValidity(message);

  const error = document.getElementById(`${field.id}-error`);

  error.textContent = message;
  error.hidden = !message;

  field.setAttribute("aria-invalid", message ? "true" : "false");

  return field.checkValidity();
}

function resetValidation() {
  fields.forEach(field => {
    field.setCustomValidity("");
    field.setAttribute("aria-invalid", "false");

    const error = document.getElementById(`${field.id}-error`);

    error.textContent = "";
    error.hidden = true;
  });
}

form.addEventListener("input", event => {
  if (!ready || submitting) {
    return;
  }

  if (event.target.getAttribute("aria-invalid") === "true") {
    validateField(event.target);
  }

  saveDraft();
});

form.addEventListener("focusout", event => {
  if (ready && !submitting && fields.includes(event.target)) {
    validateField(event.target);
  }
});

courseSelect.addEventListener("change", () => {
  updateSummary();
  updateUrl();
  saveDraft();
});

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (!ready || submitting) {
    return;
  }

  fields.forEach(field => {
    if (field.type === "text" || field.type === "email") {
      field.value = field.value.trim();
    }
  });

  const invalidFields = fields.filter(field => !validateField(field));

  if (!form.checkValidity()) {
    showStatus("Please correct the highlighted fields.");
    invalidFields[0]?.focus();

    saveDraft();
    return;
  }

  const course = selectedCourse();

  const data = {
    courseId: course.id,
    firstName: form.elements.firstName.value,
    lastName: form.elements.lastName.value,
    email: form.elements.email.value,
    experience: form.elements.experience.value,
    confirmation: true,
    date: new Date().toISOString().slice(0, 10)
  };

  submitting = true;

  setDisabled(true);
  showStatus("Submitting enrollment...");

  try {
    const enrollment = await itemService.enroll(data);

    clearDraft();

    form.reset();
    courseSelect.value = String(course.id);

    resetValidation();
    updateSummary();

    showStatus(`Enrollment confirmed. Reference #${enrollment.id}.`);
  } catch {
    showStatus("Could not submit enrollment. Please try again.");

    saveDraft();
  } finally {
    submitting = false;

    setDisabled(false);
  }
});

loadCourses();