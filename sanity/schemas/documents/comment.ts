import {CommentIcon} from '@sanity/icons/Comment'
import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'comment',
  title: 'Comment',
  type: 'document',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'article',
      title: 'Article',
      type: 'reference',
      to: [{type: 'article'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'authorName',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().min(2).max(60),
    }),
    defineField({
      name: 'body',
      title: 'Comment',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.required().min(2).max(2000),
    }),
    defineField({
      name: 'parent',
      title: 'Reply to',
      type: 'reference',
      to: [{type: 'comment'}],
    }),
    defineField({
      name: 'likes',
      title: 'Likes',
      type: 'number',
      initialValue: 0,
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: 'dislikes',
      title: 'Dislikes',
      type: 'number',
      initialValue: 0,
      validation: (rule) => rule.required().min(0),
    }),
  ],
  preview: {
    select: {title: 'authorName', subtitle: 'body', media: 'article.coverImage'},
  },
})
