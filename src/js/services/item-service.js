import { HttpClient } from "../api/http.js";
import { endpoints } from "../api/endpoints.js";

export class ItemService {
  constructor(http = new HttpClient()) {
    this.http = http;
  }

  async list(filters = {}, signal) {
    const {
      page = 1,
      limit = 6,
      search = "",
      categories = [],
      levels = [],
      price = "",
      sort = "popular"
    } = filters;

    const params = new URLSearchParams();

    params.set("_page", page);
    params.set("_limit", limit);

    if (search.trim()) {
      params.set("q", search.trim());
    }

    categories.forEach(id => {
      params.append("categoryId", id);
    });

    levels.forEach(level => {
      params.append("level", level);
    });

    if (price === "free") {
      params.set("price", 0);
    }

    if (price === "paid") {
      params.set("price_gte", 1);
    }

    const sorting = {
      popular: ["likes", "desc"],
      "price-asc": ["price", "asc"],
      "price-desc": ["price", "desc"],
      rating: ["rating", "desc"],
      newest: ["publishedAt", "desc"]
    };

    const [field, order] = sorting[sort] || sorting.popular;

    params.set("_sort", field);
    params.set("_order", order);

    const response = await this.http.get(endpoints.items, {
      params,
      signal
    });

    return {
      items: response.data,
      total: Number(response.headers["x-total-count"])
    };
  }

      async getAllCourses() {
    const response = await this.http.get(endpoints.items);
    return response.data;
  }

  async getById(id) {
    const response = await this.http.get(
      `${endpoints.items}/${id}`
    );

    return response.data;
  }

  async getCategories() {
    const response = await this.http.get(endpoints.categories);

    return response.data;
  }

  async getInstructors() {
    const response = await this.http.get(endpoints.instructors);

    return response.data;
  }

  async getReviews(id) {
    const response = await this.http.get(
      `${endpoints.items}/${id}/reviews`
    );

    return response.data;
  }

  async enroll(data) {
    const response = await this.http.post(
      endpoints.enrollments,
      data
    );

    return response.data;
  }

  async updateLikes(id, likes) {
    const response = await this.http.patch(
      `${endpoints.items}/${id}`,
      { likes }
    );

    return response.data;
  }
}

export const itemService = new ItemService();