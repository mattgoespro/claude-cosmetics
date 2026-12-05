#!/usr/bin/env node
// claude-cosmetics: copies kit files into a Claude Code mod and renders its UI to PNG.
// A mod's hooks module loads only files inside the plugin, never node_modules,
// so the kit ships as source you copy in, the way shadcn ships components.
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const kitDir = join(root, 'kit')
const kitFiles = readdirSync(kitDir)
const bare = file => file.replace(/\.tsx?$/, '')

const usage = `claude-cosmetics: drawn UI pieces and a PNG preview for Claude Code mods

  claude-cosmetics add <file...> [--dir <mod>/hooks]   copy kit files, and the kit files they import, into a mod
  claude-cosmetics add --all [--dir <mod>/hooks]       copy every kit file
  claude-cosmetics list                                show the kit files
  claude-cosmetics --version                           show the installed version
  claude-cosmetics preview <mod>/preview.tsx [--out <dir>] [--theme dark|light]
                                                       render the mod's preview states to PNG

kit files: ${kitFiles.map(bare).join(', ')}`

function fileOf(name) {
  const file = kitFiles.find(candidate => bare(candidate) === bare(name))
  if (file === undefined) throw new Error(`no kit file "${name}" (have: ${kitFiles.map(bare).join(', ')})`)
  return file
}

/** The kit files a kit file imports. */
function importsOf(file) {
  const source = readFileSync(join(kitDir, file), 'utf8')
  return [...source.matchAll(/from '\.\/([\w-]+)'/g)].map(match => fileOf(match[1]))
}

function add(args) {
  const dirAt = args.indexOf('--dir')
  const dirArg = dirAt === -1 ? 'hooks' : args[dirAt + 1]
  if (dirArg === undefined || dirArg.startsWith('--')) throw new Error('--dir needs a folder, e.g. --dir hooks')
  const dir = resolve(dirArg)
  const asked = args.includes('--all') ? kitFiles : args.filter((arg, i) => !arg.startsWith('--') && i !== dirAt + 1).map(fileOf)
  if (asked.length === 0) throw new Error('name at least one kit file, or --all')
  const wanted = new Set()
  const visit = file => {
    if (wanted.has(file)) return
    wanted.add(file)
    importsOf(file).forEach(visit)
    // drawn.tsx names ./overlay.ts as a Client module string, not an import: keep the pair together.
    if (file === 'drawn.tsx') visit('overlay.ts')
  }
  asked.forEach(visit)
  mkdirSync(dir, { recursive: true })
  for (const file of wanted) {
    const to = join(dir, file)
    const verb = existsSync(to) ? 'replaced' : 'added'
    copyFileSync(join(kitDir, file), to)
    console.log(`${verb} ${to}`)
  }
}

function preview(args) {
  const require = createRequire(import.meta.url)
  const tsxCli = join(dirname(require.resolve('tsx/package.json')), 'dist', 'cli.mjs')
  const tsconfig = join(root, 'scripts', 'tsconfig.json')
  const result = spawnSync(process.execPath, [tsxCli, '--tsconfig', tsconfig, join(root, 'scripts', 'preview.ts'), ...args], { stdio: 'inherit' })
  process.exitCode = result.status ?? 1
}

const [command, ...rest] = process.argv.slice(2)
try {
  if (command === 'add') add(rest)
  else if (command === 'list') kitFiles.forEach(file => console.log(file))
  else if (command === 'preview') preview(rest)
  else if (command === '--version' || command === '-v') console.log(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version)
  else {
    console.log(usage)
    if (command !== undefined && command !== '--help' && command !== '-h') process.exitCode = 1
  }
} catch (error) {
  console.error(`claude-cosmetics: ${error.message}`)
  process.exitCode = 1
}
