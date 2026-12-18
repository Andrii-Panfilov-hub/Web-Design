import { itemService } from "../services/item-service.js";
import { createCoursePicture } from "../core/course-images.js";
import { LikeButton } from "../components/like-button.js";

export class DetailsView {
  constructor(root) {
    this.root = root;
    this.status = root.querySelector(".course-details__status");
    this.content = root.querySelector("#course-content");
    this.version = 0;
    this.likeButton = new LikeButton(root);
  }

  set(field, value) {
    this.root.querySelector(`[data-course="${field}"]`).textContent = value;
  }

  cancel() {
    this.likeButton.clear();
    this.version++;

    document.getElementById("course-schema")?.remove();
  }

  showStatus(message, retry) {
    this.likeButton.clear();
    this.content.hidden = true;
    this.status.textContent = message;

    this.set("breadcrumb", "Course");

    if (retry) {
      const button = document.createElement("button");

      button.type = "button";
      button.textContent = "Retry";
      button.addEventListener("click", retry);

      this.status.append(" ", button);
    }
  }

  showNotFound() {
    this.cancel();
    this.showStatus("Page not found.");
    document.title = "Page not found | Course School";
  }

  async load(id) {
    const version = ++this.version;

    document.getElementById("course-schema")?.remove();

    this.showStatus("Loading course...");
    document.title = "Course details | Course School";

    try {
      const course = await itemService.getById(id);

      const [instructors, reviews] = await Promise.allSettled([
        itemService.getInstructors(),
        itemService.getReviews(id)
      ]);

      if (version !== this.version) {
        return;
      }

      this.render(
        course,
        instructors.status === "fulfilled" ? instructors.value : [],
        reviews.status === "fulfilled" ? reviews.value : null
      );
    } catch (error) {
      if (version !== this.version) {
        return;
      }

      if (error.response?.status === 404) {
        this.showNotFound();
      } else {
        this.showStatus("Could not load course.", () => this.load(id));
      }
    }
  }

  render(course, instructors, reviews) {
    const instructor = instructors.find(
      item => item.id === course.instructorId
    );

    this.set("breadcrumb", course.title);
    this.set("title", course.title);
    this.set("category", `${course.category} / ${course.level}`);
    this.set("description", course.description);

    this.set(
      "instructor",
      `Instructor: ${instructor?.name || "Information unavailable"}`
    );

    this.set("rating", `Rating: ${course.rating} / 5`);
    this.set("published", `Published: ${course.publishedAt}`);
    this.set("modules", `${course.curriculum.length} modules / ${course.lessons} lessons`);

    this.set("lessons", course.lessons);
    this.set("duration", `${course.hours} hours`);

    this.set("price", course.price === 0 ? "Free" : `$${course.price}`);
    this.set("level", course.level);
    this.set("summary-duration", `${course.hours} hours`);
    this.set("summary-lessons", course.lessons);
    this.set("format", course.format);
    this.set("language", course.language);

    this.likeButton.setCourse(course);

    this.root.querySelector("#course-picture").replaceChildren(
      createCoursePicture(course)
    );

    this.renderOutcomes(course.outcomes);
    this.renderCurriculum(course.curriculum);
    this.renderReviews(reviews);

    this.root.querySelector("#course-enroll").href =
      `form.html?course=${encodeURIComponent(course.id)}`;

    this.renderSchema(course);

    document.title = `${course.title} | Course School`;

    this.status.textContent = "";
    this.content.hidden = false;
  }

  renderOutcomes(outcomes) {
    const list = this.root.querySelector("#course-outcomes");

    list.replaceChildren();

    outcomes.forEach(outcome => {
      const item = document.createElement("li");

      item.textContent = outcome;
      list.append(item);
    });
  }

  renderCurriculum(curriculum) {
    const body = this.root.querySelector("#course-curriculum");

    body.replaceChildren();

    curriculum.forEach(module => {
      const row = document.createElement("tr");

      const title = document.createElement("th");

      title.scope = "row";
      title.textContent = module.title;

      const lessons = document.createElement("td");

      lessons.textContent = module.lessons;

      const duration = document.createElement("td");

      duration.textContent = `${module.hours} hours`;

      row.append(title, lessons, duration);
      body.append(row);
    });
  }

  renderReviews(reviews) {
    const list = this.root.querySelector("#course-reviews");

    list.replaceChildren();

    if (!Array.isArray(reviews) || reviews.length === 0) {
      const item = document.createElement("li");

      item.textContent = Array.isArray(reviews)
        ? "No reviews yet."
        : "Reviews are currently unavailable.";

      list.append(item);
      return;
    }

    reviews.forEach(review => {
      const item = document.createElement("li");

      item.textContent = `${review.rating}/5 — ${review.author}: ${review.text}`;

      list.append(item);
    });
  }

  renderSchema(course) {
    document.getElementById("course-schema")?.remove();

    const script = document.createElement("script");

    script.id = "course-schema";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Course",
      name: course.title,
      description: course.description,
      provider: {
        "@type": "Organization",
        name: "Course School"
      }
    });

    document.head.append(script);
  }
}