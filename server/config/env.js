import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: process.env.PORT || 5001,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/automated-outreach-pipeline',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  apolloApiKey: process.env.APOLLO_API_KEY,
  prospeoApiKey: process.env.PROSPEO_API_KEY,
  eazyreachClientId: process.env.EAZYREACH_CLIENT_ID,
  eazyreachClientSecret: process.env.EAZYREACH_CLIENT_SECRET,
  eazyreachKeyId: process.env.EAZYREACH_KEY_ID,
  brevoApiKey: process.env.BREVO_API_KEY,
  brevoSenderEmail: process.env.BREVO_SENDER_EMAIL
};
