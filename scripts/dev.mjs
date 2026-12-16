// Starts the local server and the Vite UI together. No extra dependencies.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const server = spawn(process.execPath, ['--experimental-strip-types', 'server/index.ts'], {
  cwd: root,
  stdio: 'inherit',
})
const ui = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['--prefix', 'ui', 'run', 'dev'], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

const stop = () => {
  server.kill()
  ui.kill()
  process.exit()
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
server.on('exit', (code) => {
  if (code && code !== 0) {
    ui.kill()
    process.exit(code)
  }
})
