import { env } from '../config/env.js';
import { createApiClient, withRetry } from '../utils/apiClient.js';

const fallbackCompanies = (domain) => [
  {
    companyName: 'Acme Growth Labs',
    domain: `growth-${domain}`
  },
  {
    companyName: 'Northstar Revenue Systems',
    domain: `northstar-${domain}`
  },
  {
    companyName: 'Vertex Cloud Operations',
    domain: `vertex-${domain}`
  }
];

export const discoverSimilarCompanies = async (domain) => {
  if (!env.apolloApiKey) {
    return fallbackCompanies(domain);
  }

  try {
    const client = createApiClient({
      baseURL: 'https://api.apollo.io/v1',
      headers: {
        api_key: env.apolloApiKey
      }
    });

    const response = await withRetry(
      () =>
        client.post('/mixed_companies/search', {
          q_organization_domains: domain,
          page: 1,
          per_page: 10
        }),
      { label: 'apollo-company-discovery' }
    );

    const companies = response.data?.organizations || [];

    if (!companies.length) {
      return fallbackCompanies(domain);
    }

    return companies
      .map((company) => ({
        companyName: company.name,
        domain:
          company.primary_domain ||
          company.website_url
            ?.replace(/^https?:\/\//, '')
            .replace(/\/$/, '')
      }))
      .filter((company) => company.companyName && company.domain);
  } catch (error) {
    console.error(
      'Apollo company discovery failed:',
      error.response?.data || error.message
    );

    return fallbackCompanies(domain);
  }
};