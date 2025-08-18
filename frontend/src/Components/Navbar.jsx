import React from 'react'

export default function Navbar({ dark, setDark }) {
  return (
    <header className="bg-white/60 dark:bg-gray-800/60 backdrop-blur sticky top-0 z-30 border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-5xl mx-auto p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-md flex items-center justify-center text-white font-bold">W</div>
          <div>
            <div className="font-semibold">WriteEdit</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Rich text + Versions + PWA</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setDark(!dark)}
            className="px-3 py-1 rounded-md border border-gray-200 dark:border-gray-700 flex items-center gap-2"
            aria-label="Toggle theme"
          >
            {dark ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      </div>
    </header>
  )
}
