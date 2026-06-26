import { env } from '../config/env.js';
import { createApiClient, withRetry } from '../utils/apiClient.js';

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!env.brevoApiKey || !env.brevoSenderEmail) {
    return {
      success: true,
      mock: true
    };
  }

  const client = createApiClient({
    baseURL: 'https://api.brevo.com/v3',
    headers: {
      'x-api-key': env.brevoApiKey
    }
  });

  try {
    const response = await withRetry(
      () =>
        client.post('/smtp/email', {
          sender: {
            email: env.brevoSenderEmail,
            name: 'Automated Outreach Pipeline'
          },
          to: [
            {
              email: to
            }
          ],
          subject,
          htmlContent: html,
          textContent: text
        }),
      { label: 'brevo-email-send' }
    );

    return {
      success: true,
      raw: response.data
    };
  } catch (error) {
    console.error(
      'BREVO ERROR:',
      error.response?.data || error.message
    );

    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
};