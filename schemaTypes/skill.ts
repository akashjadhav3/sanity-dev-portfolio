import {defineField, defineType} from 'sanity'

export const skills = defineType({
  name: 'skills',
  title: 'Skills',
  type: 'document',
  fields: [
    defineField({
      name: 'skillsList',
      title: 'Skill List',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'name',
              title: 'Skill Name',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'iconClass',
              title: 'Icon Class Name',
              description: 'Devicon class, e.g. "devicon-python-plain colored". Leave empty to show a text pill.',
              type: 'string',
            }),
            defineField({
              name: 'category',
              title: 'Category',
              type: 'string',
              options: {
                list: ['Frontend', 'Backend', 'Database & Cloud', 'AI & Automation', 'Tools'],
                layout: 'radio',
              },
            }),
          ],
          preview: {
            select: {title: 'name', subtitle: 'category'},
          },
        },
      ],
    }),
  ],
})