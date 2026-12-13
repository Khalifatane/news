import nextEnv from '@next/env'

const {loadEnvConfig} = nextEnv

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production', {
  info: () => null,
  error: console.error,
})

const required = ['NEXT_PUBLIC_SANITY_PROJECT_ID', 'NEXT_PUBLIC_SANITY_DATASET', 'SANITY_API_READ_TOKEN']
const missing = required.filter((name) => !process.env[name])

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`)
  process.exit(1)
}

console.log('Required Sanity environment variables are configured.')
console.log(
  'This template is using stega to embed Content Source Maps, see more information here: https://www.sanity.io/docs/loaders-and-overlays#26cf681fadd4',
)
