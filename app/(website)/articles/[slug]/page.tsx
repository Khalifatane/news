import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {connection} from 'next/server'
import {Suspense} from 'react'
import Link from 'next/link'
import {ArticleBody} from '@/components/ArticleBody'
import {ArticleActions} from '@/components/ArticleActions'
import {ArticleComments} from '@/components/ArticleComments'
import {NewsletterImage} from '@/components/NewsletterImage'
import {NewsletterFooter, NewsletterHeader} from '@/components/NewsletterShell'
import {sanityFetch, sanityFetchMetadata, sanityFetchStaticParams} from '@/sanity/lib/live'
import {articleQuery, newsletterHomeQuery} from '@/sanity/lib/newsletter'
import {slugsByTypeQuery, type SlugsByTypeQueryParams} from '@/sanity/lib/queries'

export async function generateStaticParams() {
  const {data} = await sanityFetchStaticParams({
    query: slugsByTypeQuery,
    params: {type: 'article'} satisfies SlugsByTypeQueryParams,
  })
  if (data.length > 0) {
    return data
  }
  // Cache Components requires `generateStaticParams` to return at least one param — an empty
  // array fails the build (https://nextjs.org/docs/messages/empty-generate-static-params).
  // With no article documents in the dataset yet, prerender a placeholder slug that resolves
  // to the 404 page instead.
  return [{slug: '__placeholder__'}]
}

export async function generateMetadata({params}: PageProps<'/articles/[slug]'>): Promise<Metadata> {
  const {slug} = await params
  const {data} = await sanityFetchMetadata({
    query: articleQuery,
    params: {slug},
    perspective: 'published',
  })
  const article: any = data

  return {
    title: article?.seoTitle || article?.title,
    description: article?.seoDescription || article?.excerpt,
  }
}

async function DynamicMetadataMarker() {
  return (
    <Suspense fallback={null}>
      <WaitForConnection />
    </Suspense>
  )
}

async function WaitForConnection() {
  await connection()
  return null
}

export default function ArticlePage({params}: PageProps<'/articles/[slug]'>) {
  return (
    <>
      <DynamicMetadataMarker />
      <Suspense fallback={null}>
        {params.then(({slug}) => <CachedArticlePage slug={slug} />)}
      </Suspense>
    </>
  )
}

async function CachedArticlePage({slug}: {slug: string}) {
  'use cache'
  const [{data: articleData}, {data: homeData}] = await Promise.all([
    sanityFetch({query: articleQuery, params: {slug}, perspective: 'published', stega: false}),
    sanityFetch({query: newsletterHomeQuery, perspective: 'published', stega: false}),
  ])
  const article: any = articleData
  if (!article) notFound()
  const home: any = (homeData as any)?.home || {}
  const categories = home.categories || (homeData as any)?.categories || []
  const latestArticles = Array.isArray((homeData as any)?.latest) ? (homeData as any).latest : []
  const relatedArticles = latestArticles
    .filter((item: any) => item?.slug && item.slug !== article.slug)
    .slice(0, 3)

  return (
    <>
      <NewsletterHeader name={home.publicationName} categories={categories} variant="newspaper" />
      <main className="article-page article-page--newspaper">
        <article className="article-newspaper">
          <header className="article-newspaper-header">
            <Link href={article.category?.slug ? `/category/${article.category.slug}` : '/'} className="article-category">
              {article.category?.title || 'News'}
            </Link>
            <h1>{article.title}</h1>
            <p className="article-intro">{article.excerpt}</p>
            <div className="article-newspaper-meta">
              <div className="article-meta">
                <NewsletterImage image={article.author?.image} alt={article.author?.name || 'Author'} className="avatar" />
                <span>Par {article.author?.name || 'la rédaction'}</span>
                <span>{article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'}) : "Aujourd'hui"}</span>
                <span>{article.readingTime || 3} min de lecture</span>
              </div>
              <div className="article-sidebar-actions">
                <a href="#article-body" className="article-read-link">
                  Lire l'article
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M2.5 8h10m-4-4 4 4-4 4" />
                  </svg>
                </a>
                <ArticleActions articleId={article._id} showComment={false} />
              </div>
            </div>
          </header>
          <div className="article-body" id="article-body">
            <figure className="article-body-cover">
              <NewsletterImage image={article.coverImage} alt={article.coverImage?.alt || article.title} className="article-cover-image" />
            </figure>
            <ArticleBody value={article.body} />
          </div>
          <aside className="article-related" aria-labelledby="article-related-heading">
            <header className="article-related-heading">
              <h2 id="article-related-heading">À la une</h2>
              <span>Saint-Louis</span>
            </header>
            {relatedArticles.map((item: any) => (
              <article className="article-related-story" key={item._id || item.slug}>
                <p className="article-category">{item.category?.title || 'Actualité'}</p>
                <h3><Link href={`/articles/${item.slug}`}>{item.title}</Link></h3>
                <p>{item.excerpt}</p>
              </article>
            ))}
          </aside>
        </article>
        <ArticleComments articleId={article._id} initialComments={article.comments || []} />
      </main>
      <NewsletterFooter name={home.publicationName} categories={categories} links={home.footerLinks} />
    </>
  )
}
