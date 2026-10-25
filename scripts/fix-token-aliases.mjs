// scripts/fix-token-aliases.mjs
// Canonicalize drifted token names to the library-wide canonical names:
//   colors.text      -> colors.ink
//   colors.secondary -> colors.accent2
//   fonts.head       -> fonts.heading
// Each rename touches THREE places so presets keep applying:
//   (a) the $t reference in elements
//   (b) the token definition `key: { label: ... }`
//   (c) the preset override key `key: '#...'` (otherwise the preset value is ignored after the rename)
// Verified collision-free: none of these templates already define the canonical key.
import { readFileSync, writeFileSync } from 'node:fs'

const jobs = [
  {
    file: 'src/core/templates/business/business-banner-16x9.ts',
    reps: [
      [/\$t:\s*'colors\.text'/g, "$t: 'colors.ink'"],
      [/text:\s*\{\s*label:/g, 'ink: { label:'],
      [/text:\s*'#/g, "ink: '#"],
    ]
  },
  {
    file: 'src/core/templates/course/course.ts',
    reps: [
      [/\$t:\s*'colors\.text'/g, "$t: 'colors.ink'"],
      [/text:\s*\{\s*label:/g, 'ink: { label:'],
      [/text:\s*'#/g, "ink: '#"],
    ]
  },
  {
    file: 'src/core/templates/emotional/emotional-music.ts',
    reps: [
      [/\$t:\s*'colors\.text'/g, "$t: 'colors.ink'"],
      [/text:\s*\{\s*label:/g, 'ink: { label:'],
      [/text:\s*'#/g, "ink: '#"],
    ]
  },
  {
    file: 'src/core/templates/festival/festival.ts',
    reps: [
      [/\$t:\s*'colors\.text'/g, "$t: 'colors.ink'"],
      [/text:\s*\{\s*label:/g, 'ink: { label:'],
      [/text:\s*'#/g, "ink: '#"],
    ]
  },
  {
    file: 'src/core/templates/art/art-extra.ts',
    reps: [
      [/\$t:\s*'colors\.secondary'/g, "$t: 'colors.accent2'"],
      [/secondary:\s*\{\s*label:/g, 'accent2: { label:'],
      [/secondary:\s*'#/g, "accent2: '#"],
    ]
  },
  {
    file: 'src/core/templates/magazine/magazine.ts',
    reps: [
      [/\$t:\s*'fonts\.head'/g, "$t: 'fonts.heading'"],
      [/head:\s*\{\s*label:/g, 'heading: { label:'],
    ]
  },
  {
    file: 'src/core/templates/handdrawn/handdrawn.ts',
    reps: [
      [/\$t:\s*'fonts\.head'/g, "$t: 'fonts.heading'"],
      [/head:\s*\{\s*label:/g, 'heading: { label:'],
    ]
  },
]

let grand = 0
for (const { file, reps } of jobs) {
  const text = readFileSync(file, 'utf8')
  let n = 0
  let out = text
  for (const [re, rep] of reps) {
    out = out.replace(re, (m) => { n++; return rep })
  }
  if (n) {
    writeFileSync(file, out)
    grand += n
    console.log(`  ${file.replace('src/core/templates/', '')}  ← ${n} 处`)
  } else {
    console.log(`  ${file.replace('src/core/templates/', '')}  (无匹配)`)
  }
}
console.log(`\n合计替换 ${grand} 处`)
