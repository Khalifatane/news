import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import Link from 'next/link'
import {ArticleBody} from '@/components/ArticleBody'
import {ArticleActions} from '@/components/ArticleActions'
import {ArticleComments} from '@/components/ArticleComments'
import {NewsletterImage} from '@/components/NewsletterImage'
import {NewsletterFooter, NewsletterHeader} from '@/components/NewsletterShell'
import {sanityFetch, sanityFetchMetadata} from '@/sanity/lib/live'
import {articleQuery, newsletterHomeQuery} from '@/sanity/lib/newsletter'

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

export default async function ArticlePage({params}: PageProps<'/articles/[slug]'>) {
  'use cache'
  const {slug} = await params
  const [{data: articleData}, {data: homeData}] = await Promise.all([
    sanityFetch({query: articleQuery, params: {slug}, perspective: 'published', stega: false}),
    sanityFetch({query: newsletterHomeQuery, perspective: 'published', stega: false}),
  ])
  const article: any = articleData
  if (!article) notFound()
  const home: any = (homeData as any)?.home || {}
  const categories = home.categories || (homeData as any)?.categories || []

  return (
    <>
      <NewsletterHeader name={home.publicationName} categories={categories} />
      <main className="article-page">
        <article className="article-layout">
          <div className="article-body" id="article-body">
            <figure className="article-body-cover">
              <NewsletterImage image={article.coverImage} alt={article.coverImage?.alt || article.title} className="article-cover-image" />
            </figure>
            <p className="article-intro">{article.excerpt}</p>
            <ArticleBody value={article.body} />
          </div>
          <header className="article-sidebar">
            <Link href={article.category?.slug ? `/category/${article.category.slug}` : '/'} className="article-category">
              {article.category?.title || 'News'}
            </Link>
            <h1>{article.title}</h1>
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
          </header>
        </article>
        <ArticleComments articleId={article._id} initialComments={article.comments || []} />
      </main>
      <NewsletterFooter name={home.publicationName} categories={categories} links={home.footerLinks} />
    </>
  )
}
