import React, { useEffect, useState } from 'react'
import EditorPanel from './Components/EditorPanel'
import Navbar from './Components/Navbar'

export default function App() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('we_dark')
    if (saved) return JSON.parse(saved)
    // default: match system
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    localStorage.setItem('we_dark', JSON.stringify(dark))
    if (dark) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [dark])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
      <Navbar dark={dark} setDark={setDark} />
      <main className="p-4 max-w-5xl mx-auto">
        <EditorPanel />
      </main>
    </div>
  )
}
