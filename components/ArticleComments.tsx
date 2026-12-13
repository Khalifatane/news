'use client'

/* oxlint-disable react/no-unstable-nested-components */

import {Suspense, use, useEffect, useState} from 'react'
import type {SyntheticEvent} from 'react'
import {io} from 'next/cache'

type VoteChoice = 'like' | 'dislike'

type Comment = {
  _id: string
  authorName: string
  body: string
  likes?: number
  dislikes?: number
  _createdAt: string
  replyingTo?: string
  replies?: Comment[]
}

function timeAgo(value: string, now: number) {
  const minutes = Math.max(1, Math.floor((now - new Date(value).getTime()) / 60000))
  if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} mo${months === 1 ? '' : 's'} ago`
  const years = Math.floor(months / 12)
  return `${years} yr${years === 1 ? '' : 's'} ago`
}

function CommentTime({value}: {value: string}) {
  use(io())
  // Next's io() suspends prerendering so this clock read runs at request time.
  // oxlint-disable-next-line react/purity
  return <time className="comment-time" dateTime={value}>{timeAgo(value, Date.now())}</time>
}

function CommentTimeFallback({value}: {value: string}) {
  const date = new Intl.DateTimeFormat('en-US', {dateStyle: 'medium', timeZone: 'UTC'}).format(new Date(value))
  return <time className="comment-time" dateTime={value}>{date}</time>
}

function initialFor(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?'
}

export function ArticleComments({articleId, initialComments}: {articleId: string; initialComments: Comment[]}) {
  const [comments, setComments] = useState(initialComments)
  const [authorName, setAuthorName] = useState('')
  const [body, setBody] = useState('')
  const [replyBody, setReplyBody] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [collapsedReplies, setCollapsedReplies] = useState<string[]>([])
  const [votes, setVotes] = useState<Record<string, VoteChoice>>({})
  const [votesReady, setVotesReady] = useState(false)
  const [votingId, setVotingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sortMode, setSortMode] = useState<'top' | 'newest'>('top')
  const voteStorageKey = `article-comment-votes:${articleId}`

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(voteStorageKey)
      if (saved) {
        const parsed: unknown = JSON.parse(saved)
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          throw new Error('Saved reaction data is invalid.')
        }
        const restored: Record<string, VoteChoice> = {}
        for (const [commentId, choice] of Object.entries(parsed)) {
          if (choice === 'like' || choice === 'dislike') restored[commentId] = choice
        }
        // oxlint-disable-next-line react/set-state-in-effect -- Restore browser-only state after hydration.
        setVotes(restored)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load saved reactions.')
    } finally {
      setVotesReady(true)
    }
  }, [voteStorageKey])

  async function submitComment(event: SyntheticEvent<HTMLFormElement>, parentId: string | null = null) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const name = authorName.trim()
    const content = (parentId ? replyBody : body).trim()

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({articleId, authorName: name, body: content, parentId}),
      })
      const created = await response.json()
      if (!response.ok) throw new Error(created.error || 'Could not publish the comment.')

      const comment: Comment = {
        _id: created._id,
        authorName: name,
        body: content,
        likes: 0,
        dislikes: 0,
        _createdAt: created._createdAt || new Date().toISOString(),
        ...(parentId ? {replyingTo: comments.find((item) => item._id === parentId)?.authorName} : {}),
      }
      if (parentId) {
        setComments((current) => current.map((item) =>
          item._id === parentId ? {...item, replies: [...(item.replies || []), comment]} : item,
        ))
        setCollapsedReplies((current) => current.filter((id) => id !== parentId))
        setReplyBody('')
        setReplyingTo(null)
      } else {
        setComments((current) => [comment, ...current])
        setBody('')
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not publish the comment.')
    } finally {
      setSubmitting(false)
    }
  }

  async function vote(commentId: string, reaction: VoteChoice) {
    const previousVote = votes[commentId] || null
    const nextVote = previousVote === reaction ? null : reaction
    const likesDelta = Number(nextVote === 'like') - Number(previousVote === 'like')
    const dislikesDelta = Number(nextVote === 'dislike') - Number(previousVote === 'dislike')
    if (likesDelta === 0 && dislikesDelta === 0) return

    setError('')
    setVotingId(commentId)
    try {
      const response = await fetch('/api/comments', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({commentId, likesDelta, dislikesDelta}),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not record your reaction.')

      const update = (comment: Comment): Comment =>
        comment._id === commentId ? {...comment, likes: result.likes, dislikes: result.dislikes} : comment
      setComments((current) => current.map((comment) => ({
        ...update(comment),
        replies: comment.replies?.map(update),
      })))

      const updatedVotes = {...votes}
      if (nextVote) updatedVotes[commentId] = nextVote
      else delete updatedVotes[commentId]
      setVotes(updatedVotes)
      try {
        window.localStorage.setItem(voteStorageKey, JSON.stringify(updatedVotes))
      } catch {
        setError('Your reaction was saved, but this browser could not remember your selection.')
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not record your reaction.')
    } finally {
      setVotingId(null)
    }
  }

  function toggleReplies(commentId: string) {
    setCollapsedReplies((current) =>
      current.includes(commentId) ? current.filter((id) => id !== commentId) : [...current, commentId],
    )
  }

  function CommentCard({comment, isReply = false}: {comment: Comment; isReply?: boolean}) {
    const selectedVote = votes[comment._id]
    return (
      <article className={`comment-item${isReply ? ' comment-item--reply' : ''}`}>
        <div className={`comment-author-row${isReply ? ' comment-author-row--reply' : ''}`}>
          <span className={`comment-avatar${isReply ? ' comment-avatar--reply' : ''}`} aria-hidden="true">
            {initialFor(comment.authorName)}
          </span>
          <div className="comment-author-meta">
            <strong>{comment.authorName}</strong>
            <span className="comment-separator" aria-hidden="true">·</span>
            <Suspense fallback={<CommentTimeFallback value={comment._createdAt} />}>
              <CommentTime value={comment._createdAt} />
            </Suspense>
          </div>
          {!isReply && (
            <div className="comment-actions">
              <button
                type="button"
                className={`comment-action comment-reaction comment-reaction--like${selectedVote === 'like' ? ' is-active' : ''}`}
                onClick={() => vote(comment._id, 'like')}
                aria-label={`Like (${comment.likes || 0})`}
                aria-pressed={selectedVote === 'like'}
                disabled={!votesReady || votingId === comment._id}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M7 22H3V10h4v12ZM21 10c0-1.1-.9-2-2-2h-6l.9-4.2.1-.5c0-.4-.2-.8-.4-1.1L12.5 1 7.2 6.3C6.8 6.7 6.6 7.3 6.6 7.9V20c0 1.1.9 2 2 2h8.1c.8 0 1.5-.5 1.8-1.2l2.1-6.2c.2-.5.3-1 .3-1.5V10Z" />
                </svg>
                <span>{comment.likes || 0}</span>
              </button>
              <button
                type="button"
                className={`comment-action comment-reaction comment-reaction--dislike${selectedVote === 'dislike' ? ' is-active' : ''}`}
                onClick={() => vote(comment._id, 'dislike')}
                aria-label={`Dislike (${comment.dislikes || 0})`}
                aria-pressed={selectedVote === 'dislike'}
                disabled={!votesReady || votingId === comment._id}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M7 2H3v12h4V2ZM21 14c0 1.1-.9 2-2 2h-6l.9 4.2.1.5c0 .4-.2.8-.4 1.1L12.5 23l-5.3-5.3c-.4-.4-.6-1-.6-1.6V4c0-1.1.9-2 2-2h8.1c.8 0 1.5.5 1.8 1.2l2.1 6.2c.2.5.3 1 .3 1.5v3Z" />
                </svg>
                <span>{comment.dislikes || 0}</span>
              </button>
              <button
                type="button"
                className="comment-action comment-reply-trigger"
                onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                aria-expanded={replyingTo === comment._id}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                </svg>
                Reply
              </button>
            </div>
          )}
        </div>
        <p className={`comment-text${isReply ? ' comment-text--reply' : ''}`}>
          {comment.replyingTo && <strong>@{comment.replyingTo} </strong>}
          {comment.body}
        </p>
      </article>
    )
  }

  const commentCount = comments.reduce(
    (count, comment) => count + 1 + (comment.replies?.length || 0),
    0,
  )
  const sortedComments = comments.toSorted((a, b) => {
    const newestFirst = new Date(b._createdAt).getTime() - new Date(a._createdAt).getTime()
    if (sortMode === 'newest') return newestFirst

    const scoreDifference = (b.likes || 0) - (b.dislikes || 0) - (a.likes || 0) + (a.dislikes || 0)
    return scoreDifference || newestFirst
  })

  return (
    <section className="interactive-comments" id="article-comments" aria-labelledby="discussion-heading">
      <header className="comments-heading">
        <div className="comments-heading-row">
          <div>
            <p className="comments-eyebrow">Letters</p>
            <h2 className="discussion-title" id="discussion-heading">The discussion</h2>
          </div>
          <span className="comments-total" aria-label={`${commentCount} comments`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2 1.4-4.3A7.5 7.5 0 1 1 20 11.5Z" /></svg>
            {commentCount} comments
          </span>
        </div>
        <p className="comments-description">Share your perspective and join the conversation.</p>
      </header>

      <div className="comments-content">
        <div className="comments-main">
          <form className="comment-send" onSubmit={(event) => submitComment(event)}>
            <h3 className="comment-form-title">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2 1.4-4.3A7.5 7.5 0 1 1 20 11.5Z" /></svg>
              <span>Share your view</span>
            </h3>
            <span className="comment-form-avatar" aria-hidden="true">{initialFor(authorName)}</span>
            <div className="comment-compose-fields comment-compose-fields--main">
              <div className="comment-compose-field">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></svg>
                <input
                  className="comment-name-input"
                  type="text"
                  aria-label="Your name"
                  autoComplete="name"
                  value={authorName}
                  onChange={(event) => setAuthorName(event.target.value)}
                  placeholder="Name"
                  required
                  minLength={2}
                  maxLength={60}
                />
              </div>
              <div className="comment-compose-field comment-compose-field--textarea">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6 4 4M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /></svg>
                <textarea
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  placeholder="What does this bring to mind?"
                  aria-label="Add a comment"
                  required
                  minLength={2}
                  maxLength={2000}
                />
              </div>
            </div>
            <button type="submit" disabled={submitting}>
              {submitting ? 'Posting...' : 'Post comment'}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7Z" /><path d="M22 2 11 13" /></svg>
            </button>
          </form>
          {error && <p className="comment-error" role="alert">{error}</p>}

          <div className="comment-toolbar">
            <h3>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2 1.4-4.3A7.5 7.5 0 1 1 20 11.5Z" /></svg>
              <span>All comments</span>
            </h3>
            <fieldset className="comment-sort">
              <legend className="sr-only">Sort comments</legend>
              {(['top', 'newest'] as const).map((mode) => (
                <button
                  type="button"
                  key={mode}
                  className={sortMode === mode ? 'is-active' : undefined}
                  aria-pressed={sortMode === mode}
                  onClick={() => setSortMode(mode)}
                >
                  {mode === 'top' ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 2c.4 3.2-2.7 4.7-2.7 7.3 0 1.2.7 2 1.6 2.5-.1-1.6 1-2.8 2.2-3.7 2.4 2 3.8 4.1 3.8 7a5.4 5.4 0 0 1-10.8 0c0-2.4 1.1-4.4 3.1-6.3C9.4 13 7 14.5 7 17.1a5 5 0 0 0 10 0C17 10.2 12.5 8.4 12.5 2Z" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                  )}
                  {mode === 'top' ? 'Top' : 'Newest'}
                </button>
              ))}
            </fieldset>
          </div>

          <div className="comment-list">
            {sortedComments.map((comment) => {
              const replies = comment.replies || []
              const repliesCollapsed = collapsedReplies.includes(comment._id)
              return (
                <div className="comment-thread" key={comment._id}>
                  <CommentCard comment={comment} />
                  {replyingTo === comment._id && (
                    <form
                      className="comment-send comment-send--reply"
                      onSubmit={(event) => submitComment(event, comment._id)}
                    >
                      <div className="comment-compose-row">
                        <span className="comment-compose-avatar" aria-hidden="true">{initialFor(authorName)}</span>
                        <div className="comment-compose-fields">
                          <input
                            className="comment-name-input"
                            type="text"
                            aria-label="Your name"
                            autoComplete="name"
                            value={authorName}
                            onChange={(event) => setAuthorName(event.target.value)}
                            placeholder="Your name"
                            required
                            minLength={2}
                            maxLength={60}
                          />
                          <textarea
                            value={replyBody}
                            onChange={(event) => setReplyBody(event.target.value)}
                            placeholder="Add a reply..."
                            aria-label="Add a reply"
                            required
                            minLength={2}
                            maxLength={2000}
                          />
                        </div>
                      </div>
                      <button type="submit" disabled={submitting}>{submitting ? 'Posting...' : 'Post reply'}</button>
                    </form>
                  )}
                  {replies.length > 0 && (
                    <>
                      <button
                        className="comment-replies-toggle"
                        type="button"
                        onClick={() => toggleReplies(comment._id)}
                        aria-expanded={!repliesCollapsed}
                      >
                        Replies ({replies.length})
                        <svg className={repliesCollapsed ? '' : 'is-expanded'} viewBox="0 0 16 16" aria-hidden="true">
                          <path d="m4 6 4 4 4-4" />
                        </svg>
                      </button>
                      <div
                        className={`comment-replies${repliesCollapsed ? ' is-collapsed' : ''}`}
                        aria-hidden={repliesCollapsed}
                      >
                        <div className="comment-replies-inner">
                          {replies.map((reply) => <CommentCard key={reply._id} comment={reply} isReply />)}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
            {comments.length === 0 && (
              <p className="comments-empty">No comments yet. Be the first to share your view.</p>
            )}
          </div>
        </div>

        <aside className="comments-aside">
          <h3>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 11v5m0-8h.01" /></svg>
            <span>Règles communautaires</span>
          </h3>
          <p>Faites preuve de bienveillance, gardez l’esprit ouvert et accueillez les points de vue différents.</p>
          <p>Veillez à ce que les commentaires restent respectueux et pertinents par rapport à l’article.</p>
        </aside>
      </div>
    </section>
  )
}
