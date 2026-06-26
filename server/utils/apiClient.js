import axios from 'axios';

export const createApiClient = ({ baseURL, headers = {}, timeout = 20000 }) =>
  axios.create({
    baseURL,
    timeout,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  });

export const withRetry = async (operation, { retries = 3, baseDelayMs = 500, label = 'api-call' } = {}) => {
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const retryable = !error.response || error.response.status >= 500 || error.response.status === 429;

      if (!retryable || attempt === retries) {
        break;
      }

      const delay = baseDelayMs * 2 ** (attempt - 1);
      console.warn(`${label} failed on attempt ${attempt}. Retrying in ${delay}ms`, {
        status: error.response?.status,
        message: error.message
      });
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
};
