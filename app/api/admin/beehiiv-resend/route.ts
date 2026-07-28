import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendToBeehiiv } from '@/lib/beehiiv'

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles').select('is_admin').eq('id', user.id).single()
    if (!profile?.is_admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const { postId } = await req.json()
    if (!postId) return NextResponse.json({ error: 'postId required' }, { status: 400 })

    const { data: post, error } = await supabase
      .from('blog_posts')
      .select('title, excerpt, body')
      .eq('id', postId)
      .single()
    if (error || !post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

    const beehiiv = await sendToBeehiiv(post.title, post.excerpt || '', post.body)
    return NextResponse.json({ beehiiv })
  } catch (e: any) {
    console.error('Beehiiv resend error:', e)
    return NextResponse.json({ error: e.message || 'Failed' }, { status: 500 })
  }
}
