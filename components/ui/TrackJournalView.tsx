'use client'
import { useEffect } from 'react'
import { track } from '@/lib/track'

// Fires one 'Journal post viewed' event per page load, into the same
// public.events table used for tool usage. Read via /api/admin/stats.
export default function TrackJournalView({ slug, title }: { slug: string; title: string }) {
  useEffect(() => {
    track('Journal post viewed', { slug, title })
  }, [slug, title])
  return null
}
