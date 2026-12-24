/**
 * As this file is reused in several other files, try to keep it lean and small.
 * Importing other npm packages here could lead to needlessly increasing the client bundle size, or end up in a server-only function that don't need it.
 */

import {createClient, type ClientConfig} from '@sanity/client'

// see https://www.sanity.io/docs/api-versioning for how versioning works
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2025-02-27'

export function getSanityConfig() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET

  if (!projectId || !dataset) {
    const missing: string[] = []
    if (!projectId) missing.push('NEXT_PUBLIC_SANITY_PROJECT_ID')
    if (!dataset) missing.push('NEXT_PUBLIC_SANITY_DATASET')
    throw new Error(`Missing required Sanity env vars: ${missing.join(', ')}`)
  }

  return {projectId, dataset, apiVersion}
}

export function getSanityClient(options: ClientConfig = {}) {
  return createClient({...getSanityConfig(), ...options})
}
/**
 * Used to configure edit intent links, for Presentation Mode, as well as to configure where the Studio is mounted in the router.
 */
export const studioUrl = '/studio'
