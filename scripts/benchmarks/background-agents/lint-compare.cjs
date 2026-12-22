// Fails when any file has more lint errors than it had before the agent ran.
// The repository has a few lint errors at the starting commit, so "zero errors" would fail every run.
const base = require('/tmp/lint-base.json')
const now = require('/tmp/lint-now.json')
const before = new Map(base.map((f) => [f.filePath, f.errorCount]))
const out = []
for (const f of now) {
  const was = before.get(f.filePath) || 0
  if (f.errorCount > was) {
    const msgs = f.messages.filter((m) => m.severity === 2).slice(0, 5).map((m) => `line ${m.line} ${m.ruleId}: ${m.message}`)
    out.push(`${f.filePath.replace(process.env.HOME + '/base/', '')}: ${msgs.join('; ')}`)
  }
}
if (out.length) {
  console.log('LINT: new errors\n' + out.join('\n'))
  process.exit(1)
}
