# Deploy Sunu Ndar on Vercel

## 1. Import the repository

In Vercel, create a project from `Khalifatane/news`. Keep the detected **Next.js** framework, repository root, and default build command (`npm run build`). The build also extracts the Sanity Studio manifest; do not override the output directory.

## 2. Configure environment variables

Add the required values in **Project Settings → Environment Variables**. Public Sanity identifiers are needed during the build; the API tokens must be stored as secrets.

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Yes | Sanity project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | Yes | Dataset used by the site |
| `SANITY_API_READ_TOKEN` | Yes | Server-side read access to Sanity |
| `SANITY_API_WRITE_TOKEN` | Optional | Required for comment submissions and voting |
| `SANITY_REVALIDATE_SECRET` | Optional | Required only when using the Sanity cache-invalidation Function |
| `SANITY_LIVE_WAIT_FOR_FUNCTION` | Optional | Set to `true` only after that Function is deployed; redeploy after changing it |

Set the required variables for Production and for Preview deployments if those previews should load Sanity content. Add the write token to an environment only if comment actions should work there.

`REVALIDATE_URL` is used when deploying/testing the Sanity Function, not by the Vercel app. `EXPOSE_TESTING_API` is CI-only; never set it in Vercel.

Use [`.env.local.example`](./.env.local.example) as the local environment-variable reference. Do not commit `.env.local` or any token.

## 3. Allow the deployed site in Sanity

In Sanity Manage, add the production domain to the project's CORS origins and allow credentials so editors can sign in to the embedded Studio at `/studio`. Add the Vercel Preview domain(s) too if you need authenticated Studio or Presentation previews there.

## 4. Deploy and verify

Deploy from Vercel or push to the connected Git branch. Check the production URL and `/studio`. If using Preview deployments, verify one with the Preview-scoped Sanity variables.

For optional Sanity Function setup and cache invalidation, follow the **Sanity Functions: invalidate before the browser refreshes** section in [`README.md`](./README.md).
