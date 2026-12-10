'use client'

import {useEffect, useRef, useState} from 'react'

export function ArticleActions({articleId, showComment = true}: {articleId: string; showComment?: boolean}) {
  const [bookmarked, setBookmarked] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const sharePopoverRef = useRef<HTMLDialogElement>(null)
  const storageKey = `article-bookmark:${articleId}`

  useEffect(() => {
    let timeoutId: number | undefined
    if (shareOpen) timeoutId = window.setTimeout(() => setShareOpen(false), 4000)
    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    }
  }, [shareOpen])

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      const popover = sharePopoverRef.current
      if (popover && event.target instanceof Node && !popover.contains(event.target)) {
        setShareOpen(false)
      }
    }

    if (shareOpen) document.addEventListener('click', closeOnOutsideClick)
    return () => document.removeEventListener('click', closeOnOutsideClick)
  }, [shareOpen])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- Restore browser-only bookmark state after hydration.
    setBookmarked(window.localStorage.getItem(storageKey) === 'true')
  }, [storageKey])

  function toggleBookmark() {
    const next = !bookmarked
    setBookmarked(next)
    window.localStorage.setItem(storageKey, String(next))
  }

  function scrollToComments() {
    document.getElementById('article-comments')?.scrollIntoView({behavior: 'smooth', block: 'start'})
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  const shareUrl = typeof window === 'undefined' ? '' : encodeURIComponent(window.location.href)
  const shareText = typeof document === 'undefined' ? '' : encodeURIComponent(document.title)

  return (
    <div className="article-actions" aria-label="Article actions">
      {showComment && (
        <button type="button" className="article-action-button" aria-label="Comment" onClick={scrollToComments}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 11.5a8.2 8.2 0 0 1-8.6 8.2A9.6 9.6 0 0 1 8 18.6L3 20l1.4-4.7A8.2 8.2 0 0 1 3 11.5 8.2 8.2 0 0 1 12.4 3.3 8.2 8.2 0 0 1 21 11.5Z" />
          </svg>
        </button>
      )}
      <button
        type="button"
        className={`article-action-button${shareOpen ? ' is-active' : ''}`}
        aria-label="Share"
        aria-expanded={shareOpen}
        onClick={() => setShareOpen((open) => !open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" />
        </svg>
      </button>
      <button
        type="button"
        className={`article-action-button${bookmarked ? ' is-active' : ''}`}
        aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark'}
        aria-pressed={bookmarked}
        onClick={toggleBookmark}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.5 3.5h11v17l-5.5-3.7-5.5 3.7v-17Z" />
        </svg>
      </button>

      {shareOpen && (
        <dialog ref={sharePopoverRef} className="article-share-popover" open aria-label="Share article">
          <a href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`} target="_blank" rel="noreferrer" aria-label="Share on X">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 3H22l-6.8 7.8L23.2 21h-6.3l-4.9-6.4L6.3 21H3.1l7.2-8.2L2.8 3h6.5l4.4 5.8L18.9 3Zm-1.1 16h1.7L8.2 4.9H6.4L17.8 19Z" /></svg>
          </a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noreferrer" aria-label="Share on Facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-3.3 0-5 1.9-5 5v2H6v4h3v6h4v-6h3l1-4h-4V9c0-.7.3-1 1-1Z" /></svg>
          </a>
          <a href={`https://wa.me/?text=${shareText}%20${shareUrl}`} target="_blank" rel="noreferrer" aria-label="Share on WhatsApp">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.7 13.7L3 21l4.4-1.2A9 9 0 1 0 12 3Zm0 16.2a7.1 7.1 0 0 1-3.6-1l-.4-.2-2.6.7.7-2.5-.3-.4A7.2 7.2 0 1 1 12 19.2Zm4-5.4c-.2-.1-1.3-.7-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a5.7 5.7 0 0 1-1.7-1 6 6 0 0 1-1.2-1.5c-.1-.2 0-.3.1-.5l.4-.5.2-.4c.1-.2 0-.3 0-.5l-.7-1.7c-.2-.5-.4-.4-.6-.4H8c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.1s.9 2.4 1 2.6a8.4 8.4 0 0 0 3.3 3c1.9.8 1.9.5 2.3.5s1.1-.4 1.3-.8c.2-.4.2-.8.1-.9-.1-.1-.3-.2-.5-.3Z" /></svg>
          </a>
          <button type="button" onClick={copyLink} aria-label="Copy link">
            {copied ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
            )}
          </button>
        </dialog>
      )}
    </div>
  )
}
