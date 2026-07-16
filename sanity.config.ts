import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { codeInput } from '@sanity/code-input'
import { markdownSchema } from 'sanity-plugin-markdown'
import { table } from '@sanity/table'
import { schemaTypes } from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'dev-portfolio',

  projectId: 'ki42qmoi',
  dataset: 'production',

  plugins: [structureTool(), visionTool(), codeInput(), markdownSchema(), table()],

  schema: {
    types: schemaTypes,
  },
})
