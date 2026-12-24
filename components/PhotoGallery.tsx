'use client'

import {useState} from 'react'
import Image from 'next/image'

import {urlForImage} from '@/sanity/lib/utils'
import type {GalleryPhotosQueryResult} from '@/sanity.types'

const photosPerPage = 7

export function PhotoGallery({photos}: {photos: GalleryPhotosQueryResult}) {
  const [page, setPage] = useState(0)
  const availablePhotos = photos.flatMap((photo) => {
    const source = urlForImage(photo.image)
    const imageUrl =
      typeof source === 'string' ? source : source?.width(1400).height(900).fit('crop').url()

    return imageUrl ? [{...photo, imageUrl}] : []
  })
  if (availablePhotos.length === 0) return null

  const pageCount = Math.ceil(availablePhotos.length / photosPerPage)
  const currentPage = Math.min(page, pageCount - 1)
  const pagePhotos = availablePhotos.slice(currentPage * photosPerPage, (currentPage + 1) * photosPerPage)
  const rows = [
    {className: 'photo-gallery-row--top', photos: pagePhotos.slice(0, 2)},
    {className: 'photo-gallery-row--middle', photos: pagePhotos.slice(2, 5)},
    {className: 'photo-gallery-row--bottom', photos: pagePhotos.slice(5, 7)},
  ]

  return (
    <main className="photo-gallery">
      <div className="photo-gallery-inner">
        <header className="photo-gallery-heading">
          <p>Our gallery</p>
        </header>

        <div className="photo-gallery-grid" id="photo-gallery-images" aria-live="polite">
          {rows.map(({className, photos: rowPhotos}) => rowPhotos.length > 0 && (
            <div
              className={`photo-gallery-row ${className}`}
              data-count={rowPhotos.length}
              key={className}
            >
              {rowPhotos.map((photo) => (
                <figure className="photo-gallery-card" key={photo._id}>
                  <div className="photo-gallery-card-image">
                    <Image
                      src={photo.imageUrl}
                      alt={photo.image?.alt || photo.caption || 'Gallery photo'}
                      fill
                      sizes="(max-width: 760px) 100vw, 60vw"
                    />
                  </div>
                  <figcaption className="photo-gallery-card-copy">
                    {photo.caption && <p className="photo-gallery-card-caption">{photo.caption}</p>}
                    {photo.comment && <p className="photo-gallery-card-comment">{photo.comment}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>

        <nav className="photo-gallery-controls" aria-label="Navigation dans la galerie">
          <button
            type="button"
            aria-label="Photos précédentes"
            aria-controls="photo-gallery-images"
            disabled={currentPage === 0}
            onClick={() => setPage(Math.max(0, currentPage - 1))}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7" /></svg>
          </button>
          <button
            type="button"
            aria-label="Photos suivantes"
            aria-controls="photo-gallery-images"
            disabled={currentPage >= pageCount - 1}
            onClick={() => setPage(Math.min(pageCount - 1, currentPage + 1))}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7" /></svg>
          </button>
        </nav>
      </div>
    </main>
  )
}
