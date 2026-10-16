import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { dirname, extname, join, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'

// These exact architecture exceptions require a reviewed rule update when the design changes.
export const CLIENT_MODULE = 'src/lib/supabase.ts'
export const CLIENT_CONSUMERS = ['src/auth/auth.tsx', 'src/data/create-adapter.ts']
export const SDK_MODULE = '@supabase/supabase-js'
export const SDK_TYPES = { 'src/auth/auth.tsx': ['Session'], 'src/data/supabase-adapter.ts': ['SupabaseClient'] }
export const CLIENT_METADATA = ['hasSupabase', 'configurationError']
const foundation = 'src/components/arc/foundation.css'
export const BOUNDARY_LIMITATIONS = 'Import level architectural regression check only, not a security boundary. Covers static imports/reexports, literal dynamic imports and CSS @import. Nonliteral dynamic imports, CommonJS require calls and arbitrary indirect access or construction are not covered.'

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name)
    return entry.isDirectory() ? walk(file) : entry.isFile() && /\.(?:ts|tsx|mts|mjs|css)$/.test(entry.name) ? [file] : []
  })
}

export function checkBoundaries(directory = process.cwd()) {
  const root = resolve(directory)
  const sourceDirectory = join(root, 'src')
  if (!existsSync(sourceDirectory)) return { files: [], errors: ['Run check:boundaries from the Shoot project root with src/ or pass that root as an argument.'], limitations: BOUNDARY_LIMITATIONS }
  const files = walk(sourceDirectory).sort()
  const errors = []
  const portable = (file) => relative(root, file).split(sep).join('/')
  const canonical = (file) => existsSync(file) ? realpathSync(file) : resolve(file)
  const clientPath = canonical(join(root, CLIENT_MODULE))
  const foundationPath = canonical(join(root, foundation))
  const options = { moduleResolution: ts.ModuleResolutionKind.Bundler, baseUrl: root, paths: { '@/*': ['src/*'] } }

  function localModule(specifier, importer) {
    const name = specifier.split(/[?#]/)[0]
    let candidate
    if (name.startsWith('@/')) candidate = resolve(root, 'src', name.slice(2))
    else if (name.startsWith('.')) candidate = resolve(dirname(importer), name)
    else if (name.startsWith('/')) candidate = resolve(root, name.slice(1))
    else return null
    if (name.endsWith('.css')) return canonical(candidate)
    if (extname(importer) === '.css' && existsSync(`${candidate}.css`)) return canonical(`${candidate}.css`)
    const resolved = ts.resolveModuleName(name, importer, options, ts.sys).resolvedModule?.resolvedFileName
    return canonical(resolved ?? candidate)
  }

  function inspectImport(importer, specifier, bindings, kind, line) {
    const file = portable(importer)
    const fail = (message) => errors.push(`${file}:${line}: ${message}`)
    if (specifier.startsWith('@supabase/')) {
      if (file === CLIENT_MODULE) return
      const allowed = SDK_TYPES[file] ?? []
      if (specifier !== SDK_MODULE || !bindings.length || !bindings.every((binding) => binding.typeOnly && allowed.includes(binding.name))) fail('Supabase SDK access is limited to the client module and the explicit Session/SupabaseClient type exceptions from @supabase/supabase-js.')
      return
    }
    const target = localModule(specifier, importer)
    if (target === foundationPath) { fail('Do not load Arc foundation.css. It is an optional reference; the app uses its scoped theme.'); return }
    if (target !== clientPath || file === CLIENT_MODULE) return
    const typeOnly = bindings.length > 0 && bindings.every((binding) => binding.typeOnly)
    const metadataOnly = bindings.length > 0 && bindings.every((binding) => binding.typeOnly || CLIENT_METADATA.includes(binding.name))
    if (kind === 'reexport' && !typeOnly && !metadataOnly) { fail('Supabase client boundary: value client reexports are forbidden outside the client module.'); return }
    if (CLIENT_CONSUMERS.includes(file)) return
    if (!typeOnly && !metadataOnly) fail(`Supabase client boundary: ${kind} is allowed only in the explicit client consumers. Import named hasSupabase/configurationError metadata or use the data adapter.`)
  }

  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    if (extname(file) === '.css') {
      const css = source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
      for (const match of css.matchAll(/@import\s+(?:url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)|"([^"]+)"|'([^']+)')/gi)) {
        const specifier = match.slice(1).find((value) => value !== undefined)
        inspectImport(file, specifier, [], 'CSS import', css.slice(0, match.index).split('\n').length)
      }
      continue
    }
    const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : file.endsWith('.mjs') ? ts.ScriptKind.JS : ts.ScriptKind.TS
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind)
    const lineAt = (node) => ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1
    const clientBindings = new Set()
    for (const node of ast.statements) {
      if (!ts.isImportDeclaration(node) || !ts.isStringLiteralLike(node.moduleSpecifier) || localModule(node.moduleSpecifier.text, file) !== clientPath || !node.importClause || node.importClause.isTypeOnly) continue
      const clause = node.importClause
      if (clause.name) clientBindings.add(clause.name.text)
      if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) clientBindings.add(clause.namedBindings.name.text)
      else if (clause.namedBindings) for (const entry of clause.namedBindings.elements) {
        if (!entry.isTypeOnly && !CLIENT_METADATA.includes((entry.propertyName ?? entry.name).text)) clientBindings.add(entry.name.text)
      }
    }
    const visit = (node) => {
      if (ts.isImportDeclaration(node) && ts.isStringLiteralLike(node.moduleSpecifier)) {
        const clause = node.importClause
        const bindings = []
        if (clause?.name) bindings.push({ name: 'default', typeOnly: clause.isTypeOnly })
        if (clause?.namedBindings) {
          if (ts.isNamespaceImport(clause.namedBindings)) bindings.push({ name: '*', typeOnly: clause.isTypeOnly })
          else for (const entry of clause.namedBindings.elements) bindings.push({ name: (entry.propertyName ?? entry.name).text, typeOnly: clause.isTypeOnly || entry.isTypeOnly })
        }
        inspectImport(file, node.moduleSpecifier.text, bindings, 'import', lineAt(node))
      } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteralLike(node.moduleSpecifier)) {
        const bindings = node.exportClause && ts.isNamedExports(node.exportClause)
          ? node.exportClause.elements.map((entry) => ({ name: (entry.propertyName ?? entry.name).text, typeOnly: node.isTypeOnly || entry.isTypeOnly }))
          : [{ name: '*', typeOnly: node.isTypeOnly }]
        inspectImport(file, node.moduleSpecifier.text, bindings, 'reexport', lineAt(node))
      } else if (portable(file) !== CLIENT_MODULE && ts.isExportDeclaration(node) && !node.moduleSpecifier && !node.isTypeOnly && node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const entry of node.exportClause.elements) {
          if (!entry.isTypeOnly && clientBindings.has((entry.propertyName ?? entry.name).text)) errors.push(`${portable(file)}:${lineAt(node)}: Supabase client boundary: value client reexports are forbidden outside the client module.`)
        }
      } else if (portable(file) !== CLIENT_MODULE && ts.isExportAssignment(node) && ts.isIdentifier(node.expression) && clientBindings.has(node.expression.text)) {
        errors.push(`${portable(file)}:${lineAt(node)}: Supabase client boundary: value client reexports are forbidden outside the client module.`)
      } else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference) && node.moduleReference.expression && ts.isStringLiteralLike(node.moduleReference.expression)) {
        inspectImport(file, node.moduleReference.expression.text, [{ name: '*', typeOnly: node.isTypeOnly }], 'import', lineAt(node))
      } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteralLike(node.argument.literal)) {
        inspectImport(file, node.argument.literal.text, [{ name: node.qualifier && ts.isIdentifier(node.qualifier) ? node.qualifier.text : '*', typeOnly: true }], 'type import', lineAt(node))
      } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
        inspectImport(file, node.arguments[0].text, [], 'dynamic import', lineAt(node))
      }
      ts.forEachChild(node, visit)
    }
    visit(ast)
  }
  return { files: files.map(portable), errors, limitations: BOUNDARY_LIMITATIONS }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv[2] === '--help') console.log('Usage: node scripts/check-boundaries.mjs [project-root]\n' + BOUNDARY_LIMITATIONS)
  else {
    try {
      const result = checkBoundaries(process.argv[2])
      for (const error of result.errors) console.error(error)
      console.log(`${result.errors.length ? 'Boundary check failed' : 'Boundary check passed'}: ${result.files.length} source files.\n${result.limitations}`)
      if (result.errors.length) process.exitCode = 1
    } catch { console.error('Boundary check could not read the project. Run from the Shoot project root or pass its path.'); process.exitCode = 1 }
  }
}
