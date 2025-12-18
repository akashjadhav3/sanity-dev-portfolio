import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'ki42qmoi',
    dataset: 'production'
  },
  deployment: {
    autoUpdates: false,
  },
})
