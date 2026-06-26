# Automated Outreach Pipeline

Automated Outreach Pipeline is a traditional MERN stack internship assignment. A user enters a company domain, reviews the generated outreach data, and sends approved emails.

The app uses only React, Vite, Tailwind CSS, React Router DOM, Axios, Node.js, Express.js, MongoDB, Mongoose, dotenv, cors, helmet, and express-validator.

## Workflow

1. Apollo API discovers similar companies from the input domain.
2. Prospeo API finds decision makers.
3. EazyReach API finds verified work emails.
4. The backend generates personalized outreach emails.
5. The frontend displays a review page before sending.
6. Brevo API sends approved emails and stores logs.

If API credentials are empty, the services return mock data so the complete flow can be tested locally.

## Architecture

```text
client/
  React + Vite + Tailwind
  Pages: Home, Progress, Review, Results
  Axios calls REST APIs

server/
  Express REST API
  Controllers, routes, services, models, middleware
  MongoDB with Mongoose
  Third-party API calls with Axios
```

## Folder Structure

```text
AutomatedOutReachPipeline/
  client/
  server/
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    utils/
    app.js
  .env.example
  .gitignore
  README.md
  package.json
```

## Installation

```bash
npm install
cp .env.example .env
npm run dev
```

Open the frontend at:

```text
http://localhost:5173
```

The backend runs at:

```text
http://localhost:5001
```

## Environment Variables

```env
PORT=5001
MONGODB_URI=
APOLLO_API_KEY=
PROSPEO_API_KEY=
EAZYREACH_CLIENT_ID=
EAZYREACH_CLIENT_SECRET=
EAZYREACH_KEY_ID=
BREVO_API_KEY=
BREVO_SENDER_EMAIL=
```

For local MongoDB:

```env
MONGODB_URI=mongodb://localhost:27017/automated-outreach-pipeline
```

For MongoDB Atlas, create a cluster, create a database user, allow your IP address, and paste the Atlas connection string into `MONGODB_URI`.

## API Documentation

### POST `/api/pipeline/start`

Starts the outreach pipeline.

```json
{
  "domain": "google.com"
}
```

### GET `/api/pipeline/status?pipelineId=...`

Returns:

```json
{
  "status": "started",
  "currentStage": "company-discovery",
  "progress": 15,
  "message": "Discovering similar companies"
}
```

### GET `/api/pipeline/summary?pipelineId=...`

Returns discovered companies, contacts, verified emails, generated emails, and totals for the review page.

### POST `/api/pipeline/send`

Sends approved emails.

```json
{
  "pipelineId": "mongo_object_id"
}
```

## Database Models

Company:

- `domain`
- `companyName`
- `createdAt`

Contact:

- `companyDomain`
- `name`
- `designation`
- `linkedinUrl`
- `email`

EmailLog:

- `email`
- `status`
- `sentAt`

## Service Files

- `server/services/companyDiscovery.service.js`: Apollo API template
- `server/services/prospeo.service.js`: Prospeo API template
- `server/services/eazyreach.service.js`: EazyReach API template
- `server/services/brevo.service.js`: Brevo API template
- `server/services/outreach.service.js`: Pipeline orchestration

## Security and Validation

- `helmet` sets secure HTTP headers.
- `cors` allows the React client to call the API.
- `express-validator` validates domain and pipeline IDs.
- Centralized error middleware formats API errors.

## Run Separately

Server:

```bash
npm run dev --workspace server
```

Client:

```bash
npm run dev --workspace client
```
