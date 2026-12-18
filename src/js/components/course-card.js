import { createCoursePicture } from "../core/course-images.js";

export function createCourseCard(course, options = {}) {
  const {
    linkPrefix = "#/item/",
    sizes = "(min-width: 1280px) 288px, (min-width: 768px) 45vw, calc(100vw - 32px)"
  } = options;

  const template = document.getElementById("course-card-template");
  const article = template.content.firstElementChild.cloneNode(true);

  article.prepend(createCoursePicture(course, {
    imageClass: "course-card__image",
    sizes,
    width: 400,
    loading: "lazy"
  }));

  article.querySelector(".course-card__meta").textContent =
    `${course.category} / ${course.level}`;

  article.querySelector(".course-card__title").textContent =
    course.title;

  article.querySelector(".course-card__description").textContent =
    course.description;

  article.querySelector(".course-card__duration").textContent =
    `${course.hours} hours / ${course.lessons} lessons`;

  article.querySelector(".course-card__price strong").textContent =
    course.price === 0 ? "Free" : `$${course.price}`;

  article.querySelector(".course-card__button").href =
    `${linkPrefix}${encodeURIComponent(course.id)}`;

  return article;
}