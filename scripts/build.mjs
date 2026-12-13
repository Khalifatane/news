import {spawnSync} from 'node:child_process'

function run(command, args) {
  const result = spawnSync(command, args, {stdio: 'inherit', shell: process.platform === 'win32'})
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

const nextCommand = process.platform === 'win32' ? 'next.cmd' : 'next'
run(nextCommand, ['build', '--turbopack'])

const sanityCommand = process.platform === 'win32' ? 'sanity.cmd' : 'sanity'
run(sanityCommand, ['manifest', 'extract', '--path', 'public/studio/static'])
