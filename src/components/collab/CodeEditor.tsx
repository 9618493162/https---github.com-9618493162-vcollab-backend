import { useState } from 'react'
import Editor from '@monaco-editor/react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  onUpdate?: (code: string, language: string) => void
}

const LANGUAGES = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'sql', label: 'SQL' },
  { id: 'json', label: 'JSON' },
  { id: 'markdown', label: 'Markdown' },
]

const STARTERS: Record<string, string> = {
  javascript: `// JavaScript\nfunction greet(name) {\n  return \`Hello, \${name}!\`\n}\n\nconsole.log(greet('World'))`,
  typescript: `// TypeScript\ninterface User {\n  id: number\n  name: string\n  email: string\n}\n\nconst getUser = (id: number): User => ({\n  id,\n  name: 'John',\n  email: 'john@example.com'\n})`,
  python: `# Python\ndef greet(name: str) -> str:\n    return f"Hello, {name}!"\n\nif __name__ == "__main__":\n    print(greet("World"))`,
  java: `// Java\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}`,
  cpp: `// C++\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}`,
  html: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Page</title>\n</head>\n<body>\n  <h1>Hello, World!</h1>\n</body>\n</html>`,
  sql: `-- SQL\nSELECT users.name, COUNT(orders.id) as order_count\nFROM users\nLEFT JOIN orders ON users.id = orders.user_id\nGROUP BY users.name\nORDER BY order_count DESC;`,
  json: `{\n  "name": "VCollab",\n  "version": "1.0.0",\n  "features": ["video", "whiteboard", "kanban"]\n}`,
}

export default function CodeEditor({ onUpdate }: Props) {
  const [language, setLanguage] = useState('javascript')
  const [code, setCode] = useState(STARTERS.javascript)
  const [output, setOutput] = useState<string[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [fontSize, setFontSize] = useState(14)
  const [showOutput, setShowOutput] = useState(false)

  const handleChange = (val: string | undefined) => {
    const c = val || ''
    setCode(c)
    onUpdate?.(c, language)
  }

  const handleLangChange = (lang: string) => {
    setLanguage(lang)
    if (STARTERS[lang]) setCode(STARTERS[lang])
    onUpdate?.(STARTERS[lang] || '', lang)
  }

  const runCode = async () => {
    if (language !== 'javascript') {
      setOutput([`ℹ️ Client-side execution is only supported for JavaScript.`, `For ${language}, copy the code and run it in your local environment.`])
      setShowOutput(true)
      return
    }
    setIsRunning(true)
    setShowOutput(true)
    const logs: string[] = []
    const origLog = console.log
    const origError = console.error
    console.log = (...args) => logs.push(args.map(String).join(' '))
    console.error = (...args) => logs.push('❌ ' + args.map(String).join(' '))
    try {
      // eslint-disable-next-line no-new-func
      new Function(code)()
      if (logs.length === 0) logs.push('✅ Code ran successfully (no output)')
    } catch (e: any) {
      logs.push(`❌ ${e.message}`)
    } finally {
      console.log = origLog
      console.error = origError
      setOutput(logs)
      setIsRunning(false)
    }
  }

  const copyCode = () => navigator.clipboard.writeText(code)
  const downloadCode = () => {
    const ext: Record<string, string> = { javascript: 'js', typescript: 'ts', python: 'py', java: 'java', cpp: 'cpp', html: 'html', css: 'css', sql: 'sql', json: 'json', markdown: 'md' }
    const blob = new Blob([code], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `code.${ext[language] || 'txt'}`
    a.click()
  }

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Toolbar */}
      <div className="bg-gray-900 border-b border-gray-800 px-3 py-2 flex items-center gap-2 flex-wrap">
        <select value={language} onChange={e => handleLangChange(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500">
          {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>

        <div className="flex items-center gap-1 bg-gray-800 rounded-lg px-2 py-1">
          <button onClick={() => setFontSize(s => Math.max(10, s - 2))} className="text-gray-400 hover:text-white text-sm w-5">−</button>
          <span className="text-gray-300 text-xs w-8 text-center">{fontSize}px</span>
          <button onClick={() => setFontSize(s => Math.min(24, s + 2))} className="text-gray-400 hover:text-white text-sm w-5">+</button>
        </div>

        <div className="flex-1" />

        <button onClick={copyCode} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs transition">📋 Copy</button>
        <button onClick={downloadCode} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs transition">⬇ Download</button>
        <button onClick={runCode} disabled={isRunning}
          className="px-4 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition flex items-center gap-1.5">
          {isRunning ? <><span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />Running…</> : <>▶ Run</>}
        </button>
      </div>

      {/* Editor + Output split */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className={showOutput ? 'h-2/3' : 'flex-1'}>
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={handleChange}
            theme="vs-dark"
            options={{
              fontSize,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              lineNumbers: 'on',
              folding: true,
              automaticLayout: true,
              padding: { top: 12, bottom: 12 },
              fontFamily: "'Fira Code', 'JetBrains Mono', monospace",
              fontLigatures: true,
              cursorBlinking: 'smooth',
              smoothScrolling: true,
            }}
          />
        </div>

        {/* Output panel */}
        <AnimatePresence>
          {showOutput && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
              className="border-t border-gray-800 bg-gray-950 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 bg-gray-900">
                <span className="text-gray-400 text-xs font-medium">Output</span>
                <button onClick={() => setShowOutput(false)} className="text-gray-600 hover:text-gray-400 text-xs transition">✕ Close</button>
              </div>
              <div className="p-4 font-mono text-xs space-y-1 max-h-32 overflow-y-auto">
                {output.map((line, i) => (
                  <div key={i} className={`${line.startsWith('❌') ? 'text-red-400' : line.startsWith('✅') ? 'text-green-400' : line.startsWith('ℹ️') ? 'text-blue-400' : 'text-gray-300'}`}>
                    {line}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
