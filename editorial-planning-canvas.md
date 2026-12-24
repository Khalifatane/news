# Editorial Planning Canvas

Use this canvas with an AI agent to plan an article before drafting it in Sanity Studio. Fill in the brief, agree on section word budgets, then use the outline to draft and review the article.

> **Important:** Word budgets below are editorial targets, not limits enforced by Sanity. The character limits in the Sanity checklist are schema validation rules.

## Studio workflow

The open Sanity Studio is at `/studio`. From **Structure**, create or open an **Article** and use its **All fields**, **Editorial**, and **SEO** tabs. Complete the plan here first, then transfer the approved headline, slug, category, author, date, reading time, cover image, excerpt, article body, flags, and SEO text into their matching Studio fields.

The Studio page inspected for this canvas was an empty **New Article** form. No existing article copy or reporting details were available to include.

## 1. Story brief

- **Working topic:**
- **Story type:** [ ] Breaking news [ ] News report [ ] Explainer [ ] Interview [ ] Feature [ ] Opinion [ ] Other:
- **Intended audience:**
- **What is the main point for readers?**
- **Why does this matter now?**
- **Geographic focus:** [ ] Saint-Louis [ ] Senegal [ ] Regional [ ] International [ ] Other:
- **Desired tone and style:**
- **Target total length (words):**
- **Estimated reading time (minutes):**

## 2. Reporting and evidence

- **Key facts to establish:**
  1.
  2.
  3.
- **Sources to consult:**
  -
- **People or organizations to contact:**
  -
- **Claims that need verification:**
  -
- **Relevant context or background:**
  -
- **Potential risks, sensitivities, or right of reply:**
  -

Ask the AI agent to flag unsupported claims, distinguish confirmed facts from allegations or opinion, and identify missing perspectives. Do not invent quotes, sources, dates, figures, or reporting.

## 3. Headline and summary

- **Working headline:**
- **Alternative headlines:**
  1.
  2.
- **Summary / excerpt (maximum 280 characters):**
- **SEO title (optional, maximum 60 characters):**
- **SEO description (optional, maximum 160 characters):**
- **Proposed URL slug (maximum 96 characters):**

## 4. Article outline and word budget

Set a target for each section. The agent should keep the total close to the target, explain any meaningful overage or shortfall, and avoid padding.

| Section | Purpose / key question | Evidence or sources to include | Target words |
| --- | --- | --- | ---: |
| Opening / lead | State the central news and why it matters |  |  |
| Section 1 |  |  |  |
| Section 2 |  |  |  |
| Section 3 |  |  |  |
| Section 4 (optional) |  |  |  |
| Closing / next steps | What readers should understand or watch for |  |  |
| **Total target** |  |  |  |

For each section, use a clear heading where useful. In Sanity, article body headings use the **Heading (H2)** style. Use quotes only when accurately sourced and attributed.

## 5. Sanity publishing details

- **Category:** (select an existing category)
- **Author:** (select an existing author)
- **Publication date:**
- **Reading time in minutes:**
- **Cover image:** (source, rights / permission, and crop notes)
- **Cover image alternative text:**
- **Inline images or captions, if any:**
- **Video embed, if any:**
- **Featured story:** [ ] Yes [ ] No
- **Trending story:** [ ] Yes [ ] No

## 6. AI agent working instructions

1. Review the brief and ask about missing essentials before drafting.
2. Propose a headline, excerpt, and section outline with a word budget for every section.
3. Check that the section budgets add up to the requested total.
4. Draft only from the facts, notes, and sources supplied or verified. Mark anything needing confirmation instead of guessing.
5. Keep paragraphs focused, use plain language, and attribute quotes and claims.
6. After drafting, report the actual word count by section and overall, plus any unresolved verification notes.
7. Check Sanity's character limits and required fields listed below. Do not claim that a word budget is a Sanity validation rule.
8. Leave publishing to the editor; do not publish without explicit approval.

## 7. Review checklist

- [ ] The headline is accurate and no longer than 150 characters.
- [ ] The slug is present, readable, and no longer than 96 characters.
- [ ] Category, author, publication date, and reading time are set.
- [ ] The excerpt is present and no longer than 280 characters.
- [ ] The cover image has useful alternative text if an image is used.
- [ ] Inline images have required alternative text; captions are accurate.
- [ ] The draft follows the agreed section order and word budgets.
- [ ] The actual word count is reported and any variance is explained.
- [ ] Names, dates, numbers, links, claims, and quotes have been checked.
- [ ] SEO title and description, if provided, are within their character limits.
- [ ] The article has been previewed and is ready for an editor to review.

## Sanity limits and required fields

These are based on the project's Article schema in `sanity/schemas/documents/article.ts`.

| Sanity field | Requirement |
| --- | --- |
| Headline | Required; maximum 150 characters |
| URL slug | Required; generated from the headline; maximum 96 characters |
| Category | Required reference to an existing category |
| Author | Required reference to an existing author |
| Publication date | Required |
| Reading time | Required; at least 1 minute |
| Summary / excerpt | Required; maximum 280 characters |
| Cover image alternative text | Required when a cover image is provided |
| Inline image alternative text | Required for each inline image |
| SEO title | Optional; maximum 60 characters |
| SEO description | Optional; maximum 160 characters |
| Article body word count | No word-count limit is enforced by the current schema |
