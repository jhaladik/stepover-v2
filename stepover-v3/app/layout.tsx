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
        {children}
      </body>
    </html>
  )
}