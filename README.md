# Sunu Ndar — Sanity-powered news magazine<!-- omit in toc -->

[![Deploy with Vercel](https://vercel.com/button)][vercel-deploy]

Sunu Ndar is a magazine-style news website built with [Next.js][nextjs] and [Sanity][sanity-homepage]. Editors publish articles, manage authors and categories, curate featured and trending stories, and update the homepage from the Sanity Studio mounted at `/studio`.

The Studio connects to Sanity Content Lake, which gives you hosted content APIs with a flexible query language, on-demand image transformations, powerful patching, and more. You can use this starter to kick-start a personal website or learn these technologies.

## Features

- Runs on [Next.js Cache Components][cache-components] — pages prerender into a static shell and refresh on content changes through Sanity Live
- Magazine-style homepage with a lead story, secondary stories, latest news, trending headlines, and an editorial ticker
- Article pages with cover images, Portable Text content, inline images, video embeds, author metadata, related stories, and comments
- Sanity content models for articles, authors, categories, comments, homepage curation, navigation, footer content, and ticker items
- Category pages and full-text article search
- A native and customizable authoring environment, accessible at `/studio`
- Real-time and collaborative content editing with fine-grained revision history
- Draft Mode, Presentation, Visual Editing, and Sanity Live updates
- Responsive editorial UI built with TypeScript, Tailwind CSS, and Next.js App Router

## Table of Contents

- [Features](#features)
- [Table of Contents](#table-of-contents)
- [Project Overview](#project-overview)
  - [Important files and folders](#important-files-and-folders)
  - [Cache Components](#cache-components)
  - [Sanity Functions: invalidate before the browser refreshes](#sanity-functions-invalidate-before-the-browser-refreshes)
- [Getting Started](#getting-started)
  - [Step 1. Install and configure the project](#install-and-configure-the-project)
  - [Step 2. Run app locally in development mode](#run-app-locally-in-development-mode)
  - [Step 3. Open the app and sign in to the Studio](#open-the-app-and-sign-in-to-the-studio)
- [Adding content with Sanity](#adding-content-with-sanity)
  - [Step 1. Create the editorial foundations](#step-1-create-the-editorial-foundations)
  - [Step 2. Publish an article](#step-2-publish-an-article)
  - [Step 3. Curate the homepage](#step-3-curate-the-homepage)
- [Deploying your application and inviting editors](#deploying-your-application-and-inviting-editors)
  - [Step 1. Deploy Next.js app to Vercel](#deploy-next.js-app-to-vercel)
  - [Step 2. Invite a collaborator](#invite-a-collaborator)
- [Questions and Answers](#questions-and-answers)
  - [It doesn't work! Where can I get help?](#it-doesnt-work-where-can-i-get-help)
  - [How can I remove the "Next steps" block?](#how-can-i-remove-the-next-steps-block)
- [Next steps](#next-steps)

## Project Overview

The public site is the reader-facing news magazine. The embedded Studio at `/studio` is the editorial workspace for creating, organizing, previewing, and publishing content.

### Important files and folders

| File(s)                                      | Description                                                                                  |
| -------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `sanity.config.ts`                           | Sanity Studio configuration and editorial schema registration                                |
| `sanity.cli.ts`                              | Sanity CLI configuration                                                                     |
| `next.config.ts`                             | Enables [Cache Components][cache-components] and sets the default `cacheLife` to Sanity Live |
| `/app/studio/[[...index]]/page.tsx`          | Where Sanity Studio is mounted at `/studio`                                                   |
| `/app/(website)/page.tsx`                    | Magazine homepage with featured, latest, trending, and ticker content                         |
| `/app/(website)/articles/[slug]/page.tsx`    | Newspaper-style article page                                                                  |
| `/app/(website)/category/[slug]/page.tsx`    | Category article listing                                                                      |
| `/app/(website)/search/page.tsx`             | Headline and article-content search                                                           |
| `/app/api/draft-mode/enable/route.ts`        | Serverless route for triggering Draft mode                                                   |
| `/app/api/revalidate/route.ts`               | Route handler the Sanity Function calls to expire cache tags before live events are released |
| `/sanity/schemas/documents/article.ts`       | Article headlines, summaries, body, media, authors, categories, SEO, and editorial flags      |
| `/sanity/schemas/documents/author.ts`        | Author names, biographies, and profile images                                                 |
| `/sanity/schemas/documents/category.ts`      | News categories and navigation order                                                          |
| `/sanity/schemas/singletons/home.ts`         | Homepage publication identity and story curation                                               |
| `/sanity/schemas/singletons/settings.ts`     | Navigation, footer, Open Graph image, and editorial ticker                                     |
| `/sanity/schemas`                            | Remaining Sanity document and object types                                                    |
| `/sanity/plugins`                            | Where the advanced Sanity Studio customization is setup                                      |
| `/sanity/lib/api.ts`,`/sanity/lib/client.ts` | Configuration for the Sanity Content Lake client                                             |
| `/sanity/lib/live.ts`                        | `sanityFetch`, `sanityFetchMetadata`, `sanityFetchStaticParams`, `getDynamicFetchOptions`    |
| `sanity.blueprint.ts`                        | [Sanity Blueprint][blueprints] that deploys the function in `/functions`                     |
| `/functions/invalidate-sync-tags`            | Sync tag invalidate [Sanity Function][functions] backing `<SanityLive waitFor="function">`   |

### Cache Components

The template enables Next.js [Cache Components][cache-components] in [`next.config.ts`](./next.config.ts):

```ts
import {sanity} from 'next-sanity/live/cache-life'

const config: NextConfig = {
  cacheComponents: true,
  cacheLife: {default: sanity},
}
```

Data fetching follows the three-layer (Page → Dynamic → Cached) pattern from the [`sanity-live-cache-components`](https://github.com/sanity-io/next-sanity/tree/main/skills/sanity-live-cache-components) skill, applied in:

- [`app/(website)/layout.tsx`](<./app/(website)/layout.tsx>) — `Dynamic/CachedNavbar` and `Dynamic/CachedFooter` share a `'use cache'` `fetchSettings` helper
- [`app/(website)/page.tsx`](<./app/(website)/page.tsx>) — magazine homepage
- [`app/(website)/articles/[slug]/page.tsx`](<./app/(website)/articles/[slug]/page.tsx>) — article route
- [`app/(website)/category/[slug]/page.tsx`](<./app/(website)/category/[slug]/page.tsx>) — category route
- [`app/(website)/search/page.tsx`](<./app/(website)/search/page.tsx>) — article search

Every cached leaf takes `perspective` and `stega` as plain props sourced from `getDynamicFetchOptions()`, so Visual Editing overlays and content-release previewing keep working in Draft Mode while the static shell is fully prerendered in production.

### Sanity Functions: invalidate before the browser refreshes

By default every open browser tab reacts to a Sanity Live event by calling a Server Action that expires the cache and refreshes the page, racing the revalidation. This template can instead have Sanity run a [Function][sync-tag-function] that expires the Next.js cache first and only then release the event, so `<SanityLive waitFor="function">` clients render fresh content on the first refresh and the cache is expired once, not once per tab.

It's opt-in and takes about ten minutes to set up. The pieces are already in the repo: [`functions/invalidate-sync-tags`](./functions/invalidate-sync-tags/index.ts) (the Function), [`sanity.blueprint.ts`](./sanity.blueprint.ts) (deploys it), [`app/api/revalidate/route.ts`](./app/api/revalidate/route.ts) (what it calls) and [`.github/workflows/blueprints.yml`](./.github/workflows/blueprints.yml) (deploys it from CI with the official [Blueprints GitHub Actions][blueprints-action]).

#### Setup

You need admin access to the Sanity project, plus access to the GitHub repository settings and the hosting provider's environment variables (Vercel below). Whenever the Sanity CLI prints an id as `<ST-abc123>`, paste it without the `<>`.

**1. Generate a secret.** It's shared between the site and the Function, and used in steps 2 and 4.

```shell
openssl rand -hex 32
```

**2. Add environment variables on Vercel** (Project → Settings → Environment Variables, Production). Don't redeploy yet.

| Name                            | Value                  |
| ------------------------------- | ---------------------- |
| `SANITY_REVALIDATE_SECRET`      | the secret from step 1 |
| `SANITY_LIVE_WAIT_FOR_FUNCTION` | `true`                 |

**3. Create a Blueprint stack and a deploy token.** Once, from your machine, in the project root:

```shell
npx sanity login
npx sanity blueprints init . --project-id <project-id> --stack-name <dataset>
npx sanity blueprints mint-deploy-token --print
npx sanity blueprints info
```

- `<project-id>` is the `NEXT_PUBLIC_SANITY_PROJECT_ID` the deployed site uses.
- A stack is a named deployment target inside the project. The name is only a label; naming it after the dataset (`production`) keeps one stack per environment.
- `mint-deploy-token` prints a token; `info` prints the stack id (`ST-…`). Keep both for step 4.
- `init` writes `.sanity/blueprint.config.json`, which is gitignored so every clone binds to its own stack. It also warns that the Blueprint is co-located with a Studio; that's fine here, the Studio is embedded in the Next.js app and the file sits next to the lockfile as [required][blueprints-layout].

**4. Configure GitHub** (Repository → Settings → Secrets and variables → Actions):

| Kind     | Name                            | Value                                             |
| -------- | ------------------------------- | ------------------------------------------------- |
| variable | `SANITY_BLUEPRINT_STACK_ID`     | the `ST-…` id from step 3                         |
| variable | `NEXT_PUBLIC_SANITY_PROJECT_ID` | same as the Vercel project (CI already uses this) |
| variable | `NEXT_PUBLIC_SANITY_DATASET`    | same as the Vercel project (CI already uses this) |
| variable | `REVALIDATE_URL`                | `https://<your-production-domain>/api/revalidate` |
| secret   | `SANITY_DEPLOY_TOKEN`           | the token from step 3                             |
| secret   | `SANITY_REVALIDATE_SECRET`      | the secret from step 1                            |

**5. Deploy the Function.** Actions → Sanity Blueprints → Run workflow → `main`. The log should end with `[Functions] Created 1 function` and `✅ Blueprints deployed successfully!`. From now on every push to `main` redeploys it and every pull request gets a plan comment showing what would change. (The workflow is skipped until `SANITY_BLUEPRINT_STACK_ID` exists, and the "Run workflow" button only appears once the workflow file is on the default branch.)

**6. Redeploy the site on Vercel** so the variables from step 2 apply.

#### Check that it works

- `npx sanity functions env list invalidate-sync-tags` lists `REVALIDATE_URL` and `SANITY_REVALIDATE_SECRET`.
- Open the site with the browser console open. The Sanity Live welcome message ends with "Events will be delayed until after a Sanity Function has processed them."
- Publish a change in the Studio. The page updates on its first refresh, and `npx sanity functions logs invalidate-sync-tags` shows `Revalidated N sync tags: …`.

#### Good to know

- Only one sync tag invalidate Function can exist per dataset, which is why the Blueprint scopes it to `NEXT_PUBLIC_SANITY_PROJECT_ID.NEXT_PUBLIC_SANITY_DATASET`. Deploying a second one fails with "a sync tag invalidation subscription already exists".
- The Function reads `REVALIDATE_URL` and `SANITY_REVALIDATE_SECRET` from whatever environment runs `blueprints deploy` (GitHub variables and secrets in CI, `.env.local` locally). Keep `SANITY_REVALIDATE_SECRET` identical on Vercel and GitHub; nothing else has to stay in sync.
- `SANITY_LIVE_WAIT_FOR_FUNCTION` is read at build time, so changing it needs a redeploy. Leave it unset for local development (the Function can't reach `localhost`) and for Preview deployments unless you point `REVALIDATE_URL` at one. Draft Mode ignores it: `includeDrafts` wins and the browser refreshes on every event.
- To deploy without GitHub Actions, add `REVALIDATE_URL` and `SANITY_REVALIDATE_SECRET` to `.env.local` and run `npx sanity blueprints deploy`.
- To try the Function against a local dev server without deploying anything:

  ```shell
  REVALIDATE_URL=http://localhost:3000/api/revalidate SANITY_REVALIDATE_SECRET=<secret> \
    npx sanity functions test invalidate-sync-tags --data '{"syncTags": ["s1:example"]}'
  ```

## Getting Started

### Required environment variables

Copy `.env.example` to `.env.local` and fill in the required values:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Yes | Sanity project identifier |
| `NEXT_PUBLIC_SANITY_DATASET` | Yes | Dataset used by the website |
| `SANITY_API_READ_TOKEN` | Yes | Server-side read access to Sanity |
| `SANITY_API_WRITE_TOKEN` | Optional | Enables comment submissions, voting, and deletion |

Find the project ID, dataset name, and API tokens in [Sanity Manage](https://www.sanity.io/manage): open the project, select the dataset, then open API settings. Use placeholders locally until you have the real values; never commit tokens.

For Vercel, open **Project → Settings → Environment Variables** and add the three required variables for **Production**, **Preview**, and **Development** as appropriate. Add `SANITY_API_WRITE_TOKEN` if comments are enabled. Redeploy after changing any `NEXT_PUBLIC_` variable because Next.js inlines those values during the build.

### Install and configure the project

Install the existing news-magazine application, connect it to your Sanity project, run it locally, and then deploy it to Vercel. For deployment-specific details, see [`vercel-installation-instructions.md`](./vercel-installation-instructions.md).

#### 1. Install dependencies and configure Sanity

```powershell
npm install
Copy-Item .env.example .env.local
```

Fill in the required Sanity values in `.env.local`. The Studio configuration and schema already live in this repository; no separate Studio project needs to be generated.

#### 2. Run app locally in development mode

From the project root, configure [`.env.local`](./.env.local) before starting the app.

```powershell
npm install
npx next dev --turbopack
```

The app runs at `http://localhost:3000`; the Sanity Studio is available at `http://localhost:3000/studio`.

#### 3. Open the app and sign in to the Studio

Open the Next.js app running locally in your browser on [http://localhost:3000](http://localhost:3000).

Open the Studio by navigating to the `/studio` route [http://localhost:3000/studio](http://localhost:3000/studio). Sign in with your Sanity account, then use the Presentation tool to preview editorial changes.

### Adding content with Sanity

#### Step 1. Create the editorial foundations

Create at least one `Category` and one `Author` document in the Studio. These are referenced by articles and are required for a complete article byline and section link.

#### Step 2. Publish an article

Create an `Article` and fill in its headline, URL slug, category, author, publication date, reading time, excerpt, cover image, and body. Use the `Featured story` and `Trending story` flags when appropriate, then publish the article.

Published articles appear on the homepage and can be opened at `/articles/<slug>`. Articles can contain Portable Text, inline images, links, and video embeds.

#### Step 3. Curate the homepage

Use the `Home` singleton to set the publication name, category navigation, featured stories, secondary story, trending stories, latest-story count, and footer links. Use `Settings` to manage the site navigation, editorial ticker, footer content, and Open Graph image.

### Deploying your application and inviting editors

#### 1. Deploy Next.js app to Vercel

Import this repository into Vercel and keep the detected Next.js framework, repository root, and default `npm run build` command. Configure these required environment variables for Production (and Preview if you want working preview deployments):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project used by the site |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset used by the site |
| `SANITY_API_READ_TOKEN` | Server-side access to published Sanity content |

Set `SANITY_API_WRITE_TOKEN` as a secret as well if comment submissions and voting should work. See [`vercel-installation-instructions.md`](./vercel-installation-instructions.md) for the full setup and optional Sanity Live Function configuration.

Do not set `EXPOSE_TESTING_API` on Vercel; it is enabled only by the GitHub Actions test build.

#### 2. Invite a collaborator

Now that you’ve deployed your Next.js application and Sanity Studio, you can optionally invite a collaborator to your Studio. Open up [Manage](https://www.sanity.io/manage), select your project and click "Invite project members"

They will be able to access the deployed Studio, where you can collaborate together on creating content.

## Questions and Answers

### It doesn't work! Where can I get help?

In case of any issues or questions, you can post:

- [GitHub Discussions for Next.js][vercel-github]
- [Sanity's GitHub Discussions][sanity-github]
- [Sanity's Community Slack][sanity-community]

### How can I remove the "Next steps" block?

You can remove it by deleting the `IntroTemplate` component in `/app/(website)/layout.tsx`.

## Next steps

- [Join our Slack community to ask questions and get help][sanity-community]
- [How to edit my content structure?][sanity-schema-types]
- [How to query content?][sanity-groq]
- [What is content modelling?][sanity-content-modelling]

[vercel-deploy]: https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FKhalifatane%2Fnews&project-name=sunu-ndar&repository-name=news
[integration]: https://www.sanity.io/docs/vercel-integration?utm_source=github.com&utm_medium=referral&utm_campaign=nextjs-v3vercelstarter
[`.env.local.example`]: .env.local.example
[nextjs]: https://github.com/vercel/next.js
[sanity-create]: https://www.sanity.io/get-started/create-project?utm_source=github.com&utm_medium=referral&utm_campaign=nextjs-v3vercelstarter
[sanity-deployment]: https://www.sanity.io/docs/deployment?utm_source=github.com&utm_medium=referral&utm_campaign=nextjs-v3vercelstarter
[sanity-homepage]: https://www.sanity.io?utm_source=github.com&utm_medium=referral&utm_campaign=nextjs-v3vercelstarter
[sanity-live]: https://www.sanity.io/docs/live-content
[sanity-community]: https://slack.sanity.io/
[sanity-schema-types]: https://www.sanity.io/docs/schema-types?utm_source=github.com&utm_medium=referral&utm_campaign=nextjs-v3vercelstarter
[sanity-github]: https://github.com/sanity-io/sanity/discussions
[sanity-groq]: https://www.sanity.io/docs/groq?utm_source=github.com&utm_medium=referral&utm_campaign=nextjs-v3vercelstarter
[sanity-content-modelling]: https://www.sanity.io/docs/content-modelling?utm_source=github.com&utm_medium=referral&utm_campaign=nextjs-v3vercelstarter
[sanity-webhooks]: https://www.sanity.io/docs/webhooks?utm_source=github.com&utm_medium=referral&utm_campaign=nextjs-v3vercelstarter
[localhost-3000]: http://localhost:3000
[localhost-3000-studio]: http://localhost:3000/studio
[vercel]: https://vercel.com
[vercel-github]: https://github.com/vercel/next.js/discussions
[presentation]: https://www.sanity.io/docs/presentation
[cache-components]: https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents
[blueprints]: https://www.sanity.io/docs/blueprints/blueprints-introduction
[blueprints-layout]: https://www.sanity.io/docs/blueprints/project-layout-and-monorepos
[blueprints-action]: https://www.sanity.io/docs/blueprints/blueprint-action
[functions]: https://www.sanity.io/docs/functions/functions-introduction
[sync-tag-function]: https://www.sanity.io/docs/functions/sync-tag-function-quickstart
