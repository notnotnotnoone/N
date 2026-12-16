import fs from 'node:fs'
import path from 'node:path'
import { execFileSync, type ChildProcess } from 'node:child_process'

/**
 * Find the real executable for a harness CLI. On Windows the command on PATH
 * is often a .ps1/.cmd shim; spawning those directly with arguments is flaky,
 * so we resolve through `where` and read the shim when needed.
 */
export function resolveCli(name: string, envVar?: string): string {
  if (envVar && process.env[envVar]) return process.env[envVar] as string
  if (process.platform !== 'win32') return name
  let lines: string[] = []
  try {
    lines = execFileSync('where.exe', [name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
  } catch {
    // fall through to the bare command name
  }
  const exe = lines.find((line) => line.toLowerCase().endsWith('.exe'))
  if (exe) return exe
  for (const line of lines) {
    if (!line.toLowerCase().endsWith('.cmd') && !line.toLowerCase().endsWith('.bat')) continue
    try {
      const content = fs.readFileSync(line, 'utf8')
      const match = content.match(/"([^"\r\n]+\.exe)"/i)
      if (match) {
        const dir = path.dirname(line)
        const resolved = match[1].replace(/%~?dp0%?\\?/gi, `${dir}${path.sep}`).replace(/%dp0%\\?/gi, `${dir}${path.sep}`)
        if (fs.existsSync(resolved)) return resolved
      }
    } catch {
      // try the next candidate
    }
  }
  return name
}

/** Kill a harness and every helper it spawned (MCP bridge, pty workers, …). */
export function killTree(proc: ChildProcess): void {
  if (!proc.pid) return
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill.exe', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true })
    } else {
      proc.kill('SIGKILL')
    }
  } catch {
    try {
      proc.kill()
    } catch {
      // already gone
    }
  }
}
