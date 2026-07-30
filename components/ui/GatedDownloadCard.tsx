'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'

type Props = {
  title: string
  description: string | null
  fileUrl: string
}

export default function GatedDownloadCard({ title, description, fileUrl }: Props) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [unlocked, setUnlocked] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'decision-tools' }),
      })
      if (!res.ok) throw new Error()
      setUnlocked(true)
      window.open(fileUrl, '_blank', 'noopener,noreferrer')
      toast.success('Sent — your download is opening')
    } catch {
      toast.error('Something went wrong — try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-5 flex flex-col">
      <svg viewBox="0 0 40 40" className="w-9 h-9 mb-3" fill="none">
        <rect x="8" y="4" width="24" height="32" rx="3" fill="none" stroke="#E96B3C" strokeWidth="2"/>
        <path d="M22 4v8h8" fill="none" stroke="#E96B3C" strokeWidth="2"/>
        <line x1="13" y1="22" x2="27" y2="22" stroke="#E96B3C" strokeWidth="2" strokeLinecap="round"/>
        <line x1="13" y1="27" x2="23" y2="27" stroke="#E96B3C" strokeWidth="2" strokeLinecap="round"/>
      </svg>
      <h3 className="font-serif text-[18px] text-ink mb-1.5">{title}</h3>
      {description && (
        <p className="text-[13px] text-muted leading-relaxed mb-4 flex-1">{description}</p>
      )}

      {unlocked ? (
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] font-semibold text-orange mt-auto"
        >
          ✦ Open download again →
        </a>
      ) : (
        <form onSubmit={handleSubmit} className="mt-auto flex flex-col gap-2">
          <input
            type="email"
            required
            placeholder="Your email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-full text-[13px] outline-none
                       transition-colors border bg-white border-border text-ink
                       placeholder:text-muted focus:border-orange"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-orange text-white font-bold text-[13px] px-5 py-2.5
                       rounded-full hover:bg-[#C85A2C] transition-colors
                       disabled:opacity-60 whitespace-nowrap"
          >
            {loading ? 'Sending…' : 'Get free download →'}
          </button>
        </form>
      )}
    </div>
  )
}
