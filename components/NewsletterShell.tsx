import Link from 'next/link'
import Image from 'next/image'

const footerYear = new Date().getFullYear()

export function NewsletterHeader({name = 'Sunu Ndar', categories = [], variant = 'default'}: {name?: string; categories?: any[]; variant?: 'default' | 'newspaper' | 'category'}) {
  const date = new Intl.DateTimeFormat('fr-SN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
  const links = categories.length
    ? categories
    : [
        {title: 'À la une', slug: ''},
        {title: 'Politique', slug: 'politique'},
        {title: 'Société', slug: 'societe'},
        {title: 'Économie', slug: 'economie'},
        {title: 'Culture', slug: 'culture'},
        {title: 'Sport', slug: 'sport'},
      ]

  return (
    <header className={`news-head${variant === 'newspaper' ? ' news-head--newspaper' : variant === 'category' ? ' news-head--category' : ''}`}>
      <div className="news-utility">
        <time dateTime={new Date().toISOString().slice(0, 10)}>{date}</time>
        <nav aria-label="Liens rapides" className="utility-nav">
          <Link href="/category/film">Film</Link>
          <Link href="/category/politique">Politique</Link>
          <Link href="/category/sport">Sport</Link>
        </nav>
      </div>
      <div className="news-journal-label">
        <p>Le journal de Saint-Louis</p>
      </div>
      <div className="news-masthead">
        <p className="masthead-description masthead-description--left">
          We share news and insights on Saint-Louis’s culture, heritage, creative industries, and digital innovation.
        </p>
        <Link href="/" className="brand masthead-logo" aria-label={`${name}, accueil`}>
          <span>{name}</span>
        </Link>
        <p className="masthead-description masthead-description--right">
          Sunu Ndar is a programme of the Olympe des Arts association.
        </p>
      </div>
      <div className="news-hero">
        <Image
          src="/hero1.jpg"
          alt="Coastal landscape"
          width={977}
          height={120}
          priority
          sizes="(max-width: 1100px) 100vw, 1100px"
        />
      </div>
      <div className="news-primary-nav">
        <nav aria-label="Navigation principale">
          {links.map((item: any, index: number) => (
            <Link
              className={variant !== 'category' && index === 0 ? 'is-active' : undefined}
              href={item.slug ? `/category/${item.slug}` : '/'}
              key={item._id || item.slug || item.title}
            >
              {item.title}
            </Link>
          ))}
        </nav>
        <Link href="/search" className="search-link" aria-label="Rechercher">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4.2 4.2" /></svg>
        </Link>
      </div>
    </header>
  )
}

export function NewsletterFooter({name = 'Sunu Ndar', categories = [], links = []}: {name?: string; categories?: any[]; links?: any[]}) {
  return (
    <footer className="news-footer">
      <div className="news-footer-panel">
        <div className="news-footer-grid">
          <div className="news-footer-brand">
            <Link href="/" className="news-footer-wordmark">{name}</Link>
            <p className="news-footer-brand-kicker">Le journal de Saint-Louis</p>
            <p className="news-footer-description">
              Regards, récits et analyses pour suivre les transformations de Saint-Louis et de la vallée du fleuve.
            </p>
            <div className="news-footer-socials" aria-hidden="true">
              <span>
                <svg viewBox="0 0 24 24"><path d="M13.6 20v-7h2.3l.4-2.8h-2.7V8.4c0-.8.3-1.3 1.4-1.3h1.4V4.6c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.7v2h-2.3V13h2.3v7h2.8Z" /></svg>
              </span>
              <span>
                <svg viewBox="0 0 24 24"><rect x="4.5" y="4.5" width="15" height="15" rx="4" /><circle cx="12" cy="12" r="3.5" /><circle className="news-footer-social-dot" cx="17.2" cy="6.9" r=".8" /></svg>
              </span>
              <span>
                <svg viewBox="0 0 24 24"><path d="M20 8.2a2.1 2.1 0 0 0-1.5-1.5C17.2 6.3 12 6.3 12 6.3s-5.2 0-6.5.4A2.1 2.1 0 0 0 4 8.2a22 22 0 0 0-.4 3.8 22 22 0 0 0 .4 3.8 2.1 2.1 0 0 0 1.5 1.5c1.3.4 6.5.4 6.5.4s5.2 0 6.5-.4a2.1 2.1 0 0 0 1.5-1.5 22 22 0 0 0 .4-3.8 22 22 0 0 0-.4-3.8Z" /><path d="m10 15 4.5-3-4.5-3v6Z" /></svg>
              </span>
            </div>
          </div>

          <nav className="news-footer-column" aria-label="Rubriques">
            <h2>Rubriques</h2>
            {categories.map((category: any) => (
              <Link href={category.slug ? `/category/${category.slug}` : '#'} key={category._id || category.slug || category.title}>
                {category.title}
              </Link>
            ))}
          </nav>

          <nav className="news-footer-column" aria-label="Le journal">
            <h2>Le journal</h2>
            <Link href="/">À la une</Link>
            <Link href="/search">Nos enquêtes</Link>
            <Link href="/">L’édition du jour</Link>
            <span>Notre mission</span>
          </nav>

          <nav className="news-footer-column" aria-label="Services">
            <h2>Services</h2>
            <a href="#footer-newsletter-signup">Newsletter</a>
            <span>Nous écrire</span>
            <span>Publicité</span>
            <span>Mentions légales</span>
          </nav>

          <section className="news-footer-newsletter" id="footer-newsletter-signup" aria-labelledby="footer-newsletter-title">
            <p className="news-footer-column-title">La lettre du fleuve</p>
            <h2 id="footer-newsletter-title">Les récits essentiels,<br />chaque semaine.</h2>
            <p className="news-footer-newsletter-copy">Recevez une sélection de nos articles et rendez-vous de Saint-Louis.</p>
            <fieldset className="news-footer-signup" aria-describedby="footer-signup-note">
              <legend className="visually-hidden">Inscription à la newsletter</legend>
              <label className="visually-hidden" htmlFor="footer-signup-email">Votre adresse e-mail</label>
              <input id="footer-signup-email" type="email" placeholder="Votre adresse e-mail" disabled />
              <button type="button" disabled>S’inscrire</button>
            </fieldset>
            <p className="news-footer-signup-note visually-hidden" id="footer-signup-note">L’inscription à la newsletter n’est pas encore disponible.</p>
          </section>
        </div>

        <div className="news-footer-bottom">
          <div className="news-footer-bottom-inner">
            <small>© {footerYear} {name} — Saint-Louis, Sénégal</small>
            <nav aria-label="Informations légales">
              {links.length
                ? links.map((item: any) => <a href={item.url} key={item._key || item.label}>{item.label}</a>)
                : <><span>Confidentialité</span><span>Cookies</span><span>Accessibilité</span></>}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  )
}
