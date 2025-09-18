import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'StepOver v3 - Decision Physics',
  description: 'A scientifically-grounded decision revelation system that maps your position in 7-dimensional decision space',
  keywords: ['decision making', 'entropy', 'decision physics', 'step over', 'pick up'],
  authors: [{ name: 'StepOver Team' }],
  openGraph: {
    title: 'StepOver v3 - Decision Physics',
    description: 'Reveal your predetermined verdict through 7-dimensional decision mapping',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-stepover-darker text-white`}>
        <div className="min-h-screen flex flex-col">
          <main className="flex-grow">
            {children}
          </main>
          <footer className="border-t border-gray-900 py-4 px-6 text-center">
            <a
              href="/research"
              className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 transition-colors group"
            >
              Based on research from Kahneman, Tversky, Taleb, March, Cialdini, and Simon
              <svg
                className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </a>
          </footer>
        </div>
      </body>
    </html>
  )
}