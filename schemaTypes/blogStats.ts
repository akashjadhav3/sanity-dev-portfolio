import {defineField, defineType} from 'sanity'

// Written only by the website's /api/blog/[slug]/{view,like} endpoints.
export const blogStats = defineType({
  name: 'blogStats',
  title: 'Blog Stats',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({name: 'blog', title: 'Blog', type: 'reference', to: [{type: 'blog'}]}),
    defineField({name: 'views', title: 'Views', type: 'number'}),
    defineField({name: 'likes', title: 'Likes', type: 'number'}),
  ],
  preview: {
    select: {title: 'blog.title', views: 'views', likes: 'likes'},
    prepare: ({title, views, likes}) => ({
      title: title ?? 'Deleted blog',
      subtitle: `${views ?? 0} views · ${likes ?? 0} likes`,
    }),
  },
})
