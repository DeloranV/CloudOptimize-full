const API_BASE = import.meta.env.VITE_API_BASE || "";
const REQUEST_TIMEOUT_MS = 30000;

export class ApiError extends Error {
  constructor(message, { status = null, validationErrors = [] } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

export async function postOptimize(payload) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_BASE}/api/optimize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) {
      if (res.status === 429) {
        throw new ApiError(
          "Too many requests (rate limit exceeded). Please wait a second and try again.",
          { status: 429 }
        );
      }

      let message = `Request failed with status ${res.status}`;
      let validationErrors = [];

      try {
        const errorData = await res.json();
        if (typeof errorData.detail === "string") {
          message = errorData.detail;
        } else if (Array.isArray(errorData.detail)) {
          validationErrors = errorData.detail.map((err) => {
            const fieldPath = Array.isArray(err.loc)
              ? err.loc.filter((part) => part !== "body").join(".")
              : "input";
            return `${fieldPath}: ${err.msg}`;
          });
          message = "Input validation failed on the server.";
        }
      } catch {
        const text = await res.text().catch(() => "");
        if (text) message = `${message}: ${text}`;
      }

      throw new ApiError(message, { status: res.status, validationErrors });
    }

    return await res.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === "AbortError") {
      throw new ApiError(
        "The optimization request timed out. Try narrowing your filters or lowering complexity."
      );
    }
    throw new ApiError(
      "Could not connect to the optimization server. Verify that the backend is running."
    );
  } finally {
    clearTimeout(timeoutId);
  }
}