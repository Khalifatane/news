import {NextResponse} from 'next/server'

import {getSanityClient} from '@/sanity/lib/api'

function getWriteClient() {
  return getSanityClient({useCdn: false, token: process.env.SANITY_API_WRITE_TOKEN})
}

function configurationError(error: unknown) {
  return NextResponse.json(
    {error: error instanceof Error ? error.message : 'Sanity is not configured.'},
    {status: 500},
  )
}

export async function POST(request: Request) {
  if (!process.env.SANITY_API_WRITE_TOKEN) {
    return NextResponse.json({error: 'Comment submissions are not configured.'}, {status: 503})
  }

  const body = await request.json()
  const authorName = String(body.authorName || '').trim()
  const commentBody = String(body.body || '').trim()
  const articleId = String(body.articleId || '')
  const parentId = body.parentId ? String(body.parentId) : null

  if (authorName.length < 2 || authorName.length > 60) {
    return NextResponse.json({error: 'Please enter a name between 2 and 60 characters.'}, {status: 400})
  }
  if (commentBody.length < 2 || commentBody.length > 2000) {
    return NextResponse.json({error: 'Please enter a comment between 2 and 2000 characters.'}, {status: 400})
  }
  if (!articleId) {
    return NextResponse.json({error: 'Invalid article.'}, {status: 400})
  }

  try {
    const writeClient = getWriteClient()
    const comment = await writeClient.create({
      _type: 'comment',
      article: {_type: 'reference', _ref: articleId},
      authorName,
      body: commentBody,
      likes: 0,
      dislikes: 0,
      ...(parentId ? {parent: {_type: 'reference', _ref: parentId}} : {}),
    })
    return NextResponse.json(comment, {status: 201})
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Missing required Sanity env vars:')) {
      return configurationError(error)
    }
    return NextResponse.json({error: 'Could not publish the comment.'}, {status: 500})
  }
}

export async function PATCH(request: Request) {
  if (!process.env.SANITY_API_WRITE_TOKEN) {
    return NextResponse.json({error: 'Comment voting is not configured.'}, {status: 503})
  }

  let writeClient: ReturnType<typeof getWriteClient>
  try {
    writeClient = getWriteClient()
  } catch (error) {
    return configurationError(error)
  }

  const body = await request.json()
  const commentId = String(body.commentId || '')

  if (typeof body.body === 'string' && body.body.trim()) {
    if (!commentId) {
      return NextResponse.json({error: 'Invalid comment.'}, {status: 400})
    }
    const content = body.body.trim()
    if (content.length < 2 || content.length > 2000) {
      return NextResponse.json({error: 'Comment text must be between 2 and 2000 characters.'}, {status: 400})
    }
    await writeClient.patch(commentId).set({body: content}).commit()
    return NextResponse.json({body: content})
  }

  const likesDelta = Number(body.likesDelta)
  const dislikesDelta = Number(body.dislikesDelta)
  const validDelta = (delta: number) => Number.isInteger(delta) && [-1, 0, 1].includes(delta)

  if (
    !commentId ||
    !validDelta(likesDelta) ||
    !validDelta(dislikesDelta) ||
    (likesDelta === 0 && dislikesDelta === 0)
  ) {
    return NextResponse.json({error: 'Invalid vote.'}, {status: 400})
  }

  try {
    const updated = await writeClient
      .patch(commentId)
      .setIfMissing({likes: 0, dislikes: 0})
      .inc({likes: likesDelta, dislikes: dislikesDelta})
      .commit<{likes?: number; dislikes?: number}>()
    return NextResponse.json({likes: updated.likes || 0, dislikes: updated.dislikes || 0})
  } catch {
    return NextResponse.json({error: 'Could not record the vote.'}, {status: 500})
  }
}

export async function DELETE(request: Request) {
  if (!process.env.SANITY_API_WRITE_TOKEN) {
    return NextResponse.json({error: 'Comment deletion is not configured.'}, {status: 503})
  }

  const body = await request.json()
  const commentId = String(body.commentId || '')
  if (!commentId) {
    return NextResponse.json({error: 'Invalid comment.'}, {status: 400})
  }

  try {
    const writeClient = getWriteClient()
    await writeClient.delete(commentId)
    return NextResponse.json({deleted: true})
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Missing required Sanity env vars:')) {
      return configurationError(error)
    }
    return NextResponse.json({error: 'Could not delete the comment.'}, {status: 500})
  }
}
