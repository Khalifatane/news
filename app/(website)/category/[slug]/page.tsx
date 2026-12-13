import {defineQuery} from 'next-sanity'
import Link from 'next/link'
import {Suspense} from 'react'

import {NewsletterImage} from '@/components/NewsletterImage'
import {NewsletterFooter, NewsletterHeader} from '@/components/NewsletterShell'
import {sanityFetch} from '@/sanity/lib/live'
import {articleCardFields, newsletterHomeQuery} from '@/sanity/lib/newsletter'
const query = defineQuery(
  `{"category": *[_type == "category" && slug.current == $slug][0]{title}, "articles": *[_type == "article" && category->slug.current == $slug] | order(publishedAt desc){${articleCardFields}}}`,
)
export default function CategoryPage({params}: PageProps<'/category/[slug]'>) {
  return (
    <Suspense fallback={null}>
      {params.then(({slug}) => (
        <CategoryResults slug={slug} />
      ))}
    </Suspense>
  )
}

async function CategoryResults({slug}: {slug: string}) {
  'use cache'
  const [{data}, {data: homeData}] = await Promise.all([
    sanityFetch({query, params: {slug}, perspective: 'published', stega: false}),
    sanityFetch({query: newsletterHomeQuery, perspective: 'published', stega: false}),
  ])
  const value: any = data || {}
  const home: any = (homeData as any)?.home || {}
  const cats = home.categories || (homeData as any)?.categories || []
  const categoryTitle = value.category?.title || 'Actualités'

  return (
    <div className="category-layout">
      <NewsletterHeader name={home.publicationName} categories={cats} variant="category" />
      <main className="listing-page category-page">
        <header className="category-page-heading">
          <div>
            <p className="eyebrow">Rubrique</p>
            <h1>{categoryTitle}</h1>
          </div>
          <p className="category-page-description">
            Actualités, analyses et décryptages essentiels de la rubrique{' '}
            {categoryTitle.toLowerCase()}.
          </p>
        </header>
        <div className="listing-grid category-grid">
          {(value.articles || []).map((article: any, index: number) => (
            <Link
              href={`/articles/${article.slug}`}
              className="listing-card category-card"
              key={article._id}
            >
              <span className="category-card-media">
                <NewsletterImage
                  image={article.coverImage}
                  alt={article.title}
                  index={index}
                  className="category-card-photo"
                />
                <span className="category-card-mark" aria-hidden="true" />
              </span>
              <div className="category-card-content">
                <p className="category-card-kicker">{article.category?.title || categoryTitle}</p>
                <h2>{article.title}</h2>
                {article.excerpt && <p className="category-card-excerpt">{article.excerpt}</p>}
                <span className="category-card-meta">
                  <small>{article.author?.name ? `Par ${article.author.name}` : 'Rédaction'}</small>
                  <small>{article.readingTime || 3} min</small>
                </span>
              </div>
            </Link>
          ))}
        </div>
        {!value.articles?.length && (
          <p className="category-page-empty">
            Aucun article publié dans cette rubrique pour le moment.
          </p>
        )}
      </main>
      <NewsletterFooter name={home.publicationName} categories={cats} links={home.footerLinks} />
    </div>
  )
}
