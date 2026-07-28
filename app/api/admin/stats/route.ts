import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Returns usage totals (last 30 days) and a daily breakdown (last 14 days)
// for the key funnel events logged via lib/track.ts into public.events.
export async function GET(req: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles').select('is_admin').eq('id', user.id).single()
    if (!profile?.is_admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

    const { data: events, error } = await supabase
      .from('events')
      .select('event_name, anon_id, user_id, meta, created_at')
      .gte('created_at', since30)
      .order('created_at', { ascending: true })
      .limit(20000)

    if (error) throw error

    const rows = events || []

    // Totals: last 30 days and last 7 days, per event name
    const since7 = Date.now() - 7 * 24 * 60 * 60 * 1000
    const totals30: Record<string, number> = {}
    const totals7: Record<string, number> = {}

    // Daily breakdown for the last 14 days, per event name
    const since14 = Date.now() - 14 * 24 * 60 * 60 * 1000
    const dailyMap: Record<string, Record<string, number>> = {}

    for (const e of rows) {
      const name = e.event_name
      const t = new Date(e.created_at).getTime()

      totals30[name] = (totals30[name] || 0) + 1
      if (t >= since7) totals7[name] = (totals7[name] || 0) + 1

      if (t >= since14) {
        const day = e.created_at.slice(0, 10) // YYYY-MM-DD
        if (!dailyMap[day]) dailyMap[day] = {}
        dailyMap[day][name] = (dailyMap[day][name] || 0) + 1
      }
    }

    // Build a dense array of the last 14 days (including zero days) so the
    // chart doesn't skip gaps.
    const daily: Array<Record<string, any>> = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const key = d.toISOString().slice(0, 10)
      daily.push({ date: key, ...(dailyMap[key] || {}) })
    }

    const eventNames = Array.from(new Set(rows.map(e => e.event_name))).sort()

    // Blog reads, broken down by post (from the 'Journal post viewed' event's meta)
    const postReads: Record<string, { title: string; count7: number; count30: number }> = {}
    for (const e of rows) {
      if (e.event_name !== 'Journal post viewed') continue
      const slug = e.meta?.slug
      if (!slug) continue
      const title = e.meta?.title || slug
      if (!postReads[slug]) postReads[slug] = { title, count7: 0, count30: 0 }
      postReads[slug].count30 += 1
      if (new Date(e.created_at).getTime() >= since7) postReads[slug].count7 += 1
    }
    const topPosts = Object.entries(postReads)
      .map(([slug, v]) => ({ slug, ...v }))
      .sort((a, b) => b.count30 - a.count30)

    // Unique anonymous + logged-in participants in the last 30 days, as a
    // rough "how many people touched a tool" figure.
    const uniqueAnon = new Set(rows.filter(e => e.anon_id).map(e => e.anon_id)).size
    const uniqueUsers = new Set(rows.filter(e => e.user_id).map(e => e.user_id)).size

    return NextResponse.json({
      totals30,
      totals7,
      daily,
      eventNames,
      uniqueAnon,
      uniqueUsers,
      topPosts,
    })
  } catch (e) {
    console.error('Stats error:', e)
    return NextResponse.json({ error: 'Failed to load stats' }, { status: 500 })
  }
}
