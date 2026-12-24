import type {Metadata, ResolvingMetadata} from 'next'
import {defineQuery} from 'next-sanity'
import {notFound} from 'next/navigation'

import {CustomPortableText} from '@/components/CustomPortableText'
import {Header} from '@/components/Header'
import {NewsletterFooter, NewsletterHeader} from '@/components/NewsletterShell'
import {PhotoGallery} from '@/components/PhotoGallery'
import {
  getDynamicFetchOptions,
  sanityFetch,
  sanityFetchMetadata,
  sanityFetchStaticParams,
  type DynamicFetchOptions,
} from '@/sanity/lib/live'
import {galleryPhotosQuery, newsletterHomeQuery, newsletterShellQuery} from '@/sanity/lib/newsletter'
import {slugsByTypeQuery, type SlugsByTypeQueryParams} from '@/sanity/lib/queries'

const mediaPages: Record<string, {title: string; description: string}> = {
  galerie: {
    title: 'Galerie',
    description: 'Retrouvez les images et reportages photo de Saint-Louis.',
  },
  video: {
    title: 'Vidéo',
    description: 'Retrouvez les vidéos et reportages de Sunu Ndar.',
  },
  podcast: {
    title: 'Podcast',
    description: 'Écoutez les podcasts et récits audio de Sunu Ndar.',
  },
}

export async function generateStaticParams() {
  const {data} = await sanityFetchStaticParams({
    query: slugsByTypeQuery,
    params: {type: 'page'} satisfies SlugsByTypeQueryParams,
  })
  if (data.length > 0) {
    return data
  }
  // Cache Components requires `generateStaticParams` to return at least one param — an empty
  // array fails the build (https://nextjs.org/docs/messages/empty-generate-static-params).
  // With no page documents in the dataset yet, prerender a placeholder slug that resolves to
  // the 404 page instead.
  return [{slug: '__placeholder__'}]
}

export async function generateMetadata(
  {params}: PageProps<'/[slug]'>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const [{slug}, {perspective}] = await Promise.all([params, getDynamicFetchOptions()])
  const slugPageMetadataQuery = defineQuery(`
    *[_type == "page" && slug.current == $slug][0] {
      title,
      "overview": pt::text(overview),
    }
  `)
  const {data} = await sanityFetchMetadata({
    query: slugPageMetadataQuery,
    params: {slug},
    perspective,
  })

  return {
    title: data?.title || mediaPages[slug]?.title,
    description: data?.overview || mediaPages[slug]?.description || (await parent).description,
  }
}

export default async function SlugPage({params}: PageProps<'/[slug]'>) {
  const [{slug}, {perspective, stega}] = await Promise.all([params, getDynamicFetchOptions()])
  return <CachedSlugPage slug={slug} perspective={perspective} stega={stega} />
}

async function CachedSlugPage({
  slug,
  perspective,
  stega,
}: Awaited<PageProps<'/[slug]'>['params']> & DynamicFetchOptions) {
  'use cache'
  const slugPageQuery = defineQuery(`
    *[_type == "page" && slug.current == $slug][0] {
      _id,
      _type,
      body,
      overview,
      title,
      "slug": slug.current,
    }
  `)
  const homeQuery = slug === 'galerie' ? newsletterShellQuery : newsletterHomeQuery
  const [{data}, {data: homeData}] = await Promise.all([
    sanityFetch({query: slugPageQuery, params: {slug}, perspective, stega}),
    sanityFetch({query: homeQuery, perspective, stega}),
  ])

  const mediaPage = mediaPages[slug]
  if (!data?._id && !mediaPage) notFound()

  const {body, overview, title} = data ?? {}
  const value: any = homeData || {}
  const home = value.home || {}
  const categories = home.categories || value.categories || []
  const galleryPhotos =
    slug === 'galerie'
      ? (await sanityFetch({query: galleryPhotosQuery, perspective, stega})).data
      : []

  return (
    <>
      <NewsletterHeader name={home.publicationName} categories={categories} />
      {slug === 'galerie' ? (
        <PhotoGallery photos={galleryPhotos} />
      ) : data?._id ? (
        <>
          <Header
            id={data._id}
            type={data._type}
            path={['overview']}
            title={title || 'Untitled'}
            description={overview}
          />
          {Array.isArray(body) && (
            <CustomPortableText
              id={data._id}
              type={data._type}
              path={['body']}
              paragraphClasses="font-serif max-w-3xl text-gray-600 text-xl"
              value={body}
            />
          )}
        </>
      ) : (
        <main className="listing-page">
          <p className="eyebrow">Média</p>
          <h1>{mediaPage?.title}</h1>
          <p>{mediaPage?.description}</p>
          <p>Contenu bientôt disponible.</p>
        </main>
      )}
      <NewsletterFooter name={home.publicationName} categories={categories} links={home.footerLinks || []} />
    </>
  )
}
