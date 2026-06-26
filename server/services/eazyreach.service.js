import { env } from '../config/env.js';
import { createApiClient, withRetry } from '../utils/apiClient.js';

const mockEmailFromLinkedIn = (linkedinUrl) => {
  const slug = linkedinUrl.split('/').filter(Boolean).pop() || 'contact';

  return `${slug
    .replace(/[^a-z0-9-]/gi, '')
    .replace(/-+/g, '.')
    .toLowerCase()}@example.com`;
};

export const findVerifiedEmail = async (linkedinUrl) => {
  // Temporary fallback for internship demo.
  // This bypasses EazyReach API while keeping the same interface.
  return mockEmailFromLinkedIn(linkedinUrl);

  /*
  Original EazyReach integration kept below for future use.

  if (!env.eazyreachClientId || !env.eazyreachClientSecret || !env.eazyreachKeyId) {
    return mockEmailFromLinkedIn(linkedinUrl);
  }

  const client = createApiClient({
    baseURL: 'https://api.eazyreach.com',
    headers: {
      'X-Client-Id': env.eazyreachClientId,
      'X-Client-Secret': env.eazyreachClientSecret,
      'X-Key-Id': env.eazyreachKeyId
    }
  });

  const response = await withRetry(
    () =>
      client.post('/email/find', {
        linkedin_url: linkedinUrl
      }),
    { label: 'eazyreach-email-enrichment' }
  );

  const email = response.data?.email || response.data?.work_email;
  const isVerified =
    response.data?.verified ??
    response.data?.status === 'verified';

  return isVerified ? email : null;
  */
};