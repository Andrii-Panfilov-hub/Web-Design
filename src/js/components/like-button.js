import { itemService } from "../services/item-service.js";

const STORAGE_KEY = "course-school-liked-courses";

export class LikeButton {
  constructor(root) {
    this.button = root.querySelector("#course-like");
    this.count = root.querySelector('[data-course="likes"]');
    this.status = root.querySelector("#like-status");

    this.current = null;
    this.pending = new Map();
    this.likedIds = this.readLikes();

    this.button.addEventListener("click", () => this.toggle());
  }

  readLikes() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

      return new Set(Array.isArray(data) ? data.map(String) : []);
    } catch {
      return new Set();
    }
  }

  saveLikes() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([...this.likedIds])
      );
    } catch {
      // Likes remain available during the current session.
    }
  }

  setCourse(course) {
    this.current = {
      id: course.id,
      likes: Number(course.likes) || 0
    };

    this.status.textContent = "";

    this.render();
  }

  clear() {
    this.current = null;
  }

  render() {
    if (!this.current) {
      return;
    }

    const id = String(this.current.id);
    const change = this.pending.get(id);

    const liked = change ? change.liked : this.likedIds.has(id);
    const likes = change ? change.likes : this.current.likes;

    this.count.textContent = likes;
    this.button.disabled = Boolean(change);
    this.button.setAttribute("aria-pressed", String(liked));
  }

  async toggle() {
    if (!this.current) {
      return;
    }

    const course = this.current;
    const id = String(course.id);

    if (this.pending.has(id)) {
      return;
    }

    const previousLikes = course.likes;
    const wasLiked = this.likedIds.has(id);

    const change = {
      liked: !wasLiked,
      likes: Math.max(0, previousLikes + (wasLiked ? -1 : 1))
    };

    this.pending.set(id, change);
    this.status.textContent = "";

    this.render();

    try {
      const updated = await itemService.updateLikes(
        course.id,
        change.likes
      );

      if (change.liked) {
        this.likedIds.add(id);
      } else {
        this.likedIds.delete(id);
      }

      this.saveLikes();

      if (String(this.current?.id) === id) {
        this.current.likes = updated.likes;
      }
    } catch {
      if (String(this.current?.id) === id) {
        this.current.likes = previousLikes;
        this.status.textContent = "Could not save like. Try again.";
      }
    } finally {
      this.pending.delete(id);

      this.render();
    }
  }
}