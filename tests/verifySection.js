import { readFileSync } from 'node:fs'

const verifyList = readFileSync('VERIFY.md', 'utf8').replaceAll('\r\n', '\n')

// The checkbox lines under a "### heading" in VERIFY.md, and whether every box is ticked
export function verifySection(heading) {
  const section = verifyList.split(`### ${heading}\n`)[1]?.split(/\n#{2,3} /)[0] ?? ''
  const boxes = section.split('\n').filter((line) => line.startsWith('- ['))
  return { lines: boxes.map((line) => line.slice(6)), ticked: boxes.every((line) => line.startsWith('- [x]')) }
}
