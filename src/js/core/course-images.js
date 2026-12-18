const images = import.meta.glob("../../assets/img/*.{jpg,webp}", {
  eager: true,
  query: "?url",
  import: "default"
});

function imageUrl(cover, width, extension) {
  return images[`../../assets/img/${cover}-${width}.${extension}`] || "";
}

function imageSet(cover, widths, extension) {
  return widths.map(width => {
    const url = imageUrl(cover, width, extension);

    return url ? `${url} ${width}w` : "";
  }).filter(Boolean).join(", ");
}

export function createCoursePicture(course, options = {}) {
  const {
    imageClass = "course__image",
    sizes = "(min-width: 1280px) 800px, (min-width: 768px) 45vw, calc(100vw - 32px)",
    width = 800,
    loading = "eager"
  } = options;

  const cover = [course.cover, course.slug, "frontend"]
    .find(name => name && imageUrl(name, 400, "jpg")) || "frontend";

  const widths = course.widths || [400, 800, 1200];

  const selectedWidth = imageUrl(cover, width, "jpg")
    ? width
    : 400;

  const picture = document.createElement("picture");
  const source = document.createElement("source");
  const image = document.createElement("img");

  source.type = "image/webp";
  source.srcset = imageSet(cover, widths, "webp");
  source.sizes = sizes;

  image.className = imageClass;
  image.src = imageUrl(cover, selectedWidth, "jpg");
  image.srcset = imageSet(cover, widths, "jpg");
  image.sizes = sizes;
  image.alt = "";
  image.width = selectedWidth;
  image.height = Math.round(selectedWidth * (course.height || 267) / 400);
  image.loading = loading;

  picture.append(source, image);

  return picture;
}