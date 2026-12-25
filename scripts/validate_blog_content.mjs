import {readFile} from "node:fs/promises";

const isHttpUrl = (value) => {
  if (typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.hostname.length > 0 && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
};

export function validateBlogPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { valid: false, post_count: 0, errors: ["root must be a JSON object"] };
  }
  if (!Array.isArray(payload.posts)) {
    return { valid: false, post_count: 0, errors: ["posts must be an array"] };
  }
  payload.posts.forEach((post, index) => {
    const prefix = "posts[" + index + "]";
    if (!post || typeof post !== "object" || Array.isArray(post)) {
      errors.push(prefix + " must be an object");
      return;
    }
    for (const field of ["title", "html", "date", "marker", "category"]) {
      if (typeof post[field] !== "string" || post[field].trim() === "") {
        errors.push(prefix + "." + field + " must be a non-empty string");
      }
    }
    if (typeof post.date === "string" && post.date.trim() && !Number.isFinite(Date.parse(post.date))) {
      errors.push(prefix + ".date must be parseable");
    }
    for (const field of ["url", "imageUrl"]) {
      if (post[field] !== undefined && post[field] !== null && post[field] !== "" && !isHttpUrl(post[field])) {
        errors.push(prefix + "." + field + " must be an absolute HTTP(S) URL when supplied");
      }
    }
  });
  return { valid: errors.length === 0, post_count: payload.posts.length, errors };
}

async function main() {
  const path = process.argv[2] || "blog.json";
  const payload = JSON.parse(await readFile(path, "utf8"));
  const result = validateBlogPayload(payload);
  process.stdout.write(JSON.stringify({ file: path, ...result }, null, 2) + "\n");
  if (!result.valid) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1])) {
  main().catch((error) => {
    process.stderr.write("Headless content validation failed: " + error.message + "\n");
    process.exitCode = 1;
  });
}
