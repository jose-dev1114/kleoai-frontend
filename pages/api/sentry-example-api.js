// Custom error class for Sentry testing
class SentryExampleAPIError extends Error {
  constructor(message) {
    super(message);
    this.name = "SentryExampleAPIError";
  }
}

// A faulty API route to test Sentry's error monitoring
export default function handler(_req, res) {
  try {
    throw new SentryExampleAPIError("This error is raised on the backend called by the example page.");
    // The next line won't be reached because the error is thrown above
    res.status(200).json({ name: "John Doe" });
  } catch (error) {
    // Optional: Log error or rethrow for Sentry to catch
    console.error(error);
    res.status(500).json({ error: error.message });
  }
}
