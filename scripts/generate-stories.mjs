import { promises as fs } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const rootDir = path.resolve(__dirname, '..')

const argv = new Set(process.argv.slice(2))
const force = argv.has('--force')
const includeRootComponents = argv.has('--include-components')

const COMPONENT_DIRS = [
  { dir: path.join(rootDir, 'components', 'ui'), group: 'UI' },
  ...(includeRootComponents ? [{ dir: path.join(rootDir, 'components'), group: 'Common' }] : [])
]

const outDir = path.join(rootDir, 'stories', 'auto')

const isVueFile = (name) => name.endsWith('.vue')

const toTitle = (group, relPathNoExt) => {
  // e.g. group=UI, relPathNoExt=button/Button -> UI/Button/Button
  const parts = relPathNoExt.split(path.sep).filter(Boolean)
  return [group, ...parts].join('/')
}

const safeStoryFilename = (group, relPathNoExt) => {
  const flat = `${group}__${relPathNoExt.replaceAll(path.sep, '__')}`
  return `${flat}.stories.ts`
}

async function walkVueFiles(dir) {
  const results = []

  async function walk(currentDir) {
    const entries = await fs.readdir(currentDir, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue
      if (entry.name === 'node_modules') continue
      if (entry.name === '.nuxt') continue

      const fullPath = path.join(currentDir, entry.name)
      if (entry.isDirectory()) {
        await walk(fullPath)
      } else if (entry.isFile() && isVueFile(entry.name)) {
        results.push(fullPath)
      }
    }
  }

  await walk(dir)
  return results
}

function renderStoryTs({ title, importPath, componentName }) {
  return `import type { Meta, StoryObj } from '@storybook/vue3'

// @ts-expect-error - Vue SFC module resolution
import Component from '${importPath}'

const meta: Meta<typeof Component> = {
  title: '${title}',
  component: Component,
  tags: ['autodocs'],
  args: {}
}

export default meta

type Story = StoryObj<typeof Component>

export const Default: Story = {
  render: (args) => ({
    components: { Component },
    setup: () => ({ args }),
    template: '<Component v-bind="args" />'
  })
}
`
}

async function main() {
  await fs.mkdir(outDir, { recursive: true })

  let generated = 0
  let skipped = 0

  for (const { dir, group } of COMPONENT_DIRS) {
    const exists = await fs
      .stat(dir)
      .then((s) => s.isDirectory())
      .catch(() => false)

    if (!exists) continue

    const files = await walkVueFiles(dir)

    for (const filePath of files) {
      // Skip UI index barrel files etc.
      if (filePath.endsWith(path.join('components', 'ui', 'index.ts'))) continue

      const relFromDir = path.relative(dir, filePath)
      const relNoExt = relFromDir.replace(/\.vue$/i, '')

      const title = toTitle(group, relNoExt)
      const outFile = path.join(outDir, safeStoryFilename(group, relNoExt))

      // Import path relative from story file location
      const importPath = path
        .relative(outDir, filePath)
        .split(path.sep)
        .join('/')

      const componentName = path.basename(relNoExt)

      const already = await fs
        .stat(outFile)
        .then(() => true)
        .catch(() => false)

      if (already && !force) {
        skipped++
        continue
      }

      const content = renderStoryTs({ title, importPath, componentName })
      await fs.writeFile(outFile, content, 'utf8')
      generated++
    }
  }

  // eslint-disable-next-line no-console
  console.log(`Generated: ${generated}, skipped: ${skipped} (${force ? 'force' : 'no force'})`)
  // eslint-disable-next-line no-console
  console.log(`Output: ${path.relative(rootDir, outDir)}`)
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err)
  process.exit(1)
})
