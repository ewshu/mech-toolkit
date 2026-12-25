// Starts Vitest with an uppercase Windows drive letter.
// VS Code terminals often open in "c:\..." while Vite resolves paths to "C:/...". Node treats those as
// different files, loads Vitest twice, and every test file fails with "failed to find the current suite".
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path
  .resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  .replace(/^[a-z]:/, (drive) => drive.toUpperCase())

process.chdir(root)
await import(pathToFileURL(path.join(root, 'node_modules/vitest/vitest.mjs')).href)
