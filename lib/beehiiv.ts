export async function sendToBeehiiv(title: string, excerpt: string, body: string): Promise<{ sent: boolean; error?: string }> {
  if (!process.env.BEEHIIV_API_KEY || !process.env.BEEHIIV_PUBLICATION_ID) {
    return { sent: false, error: 'Beehiiv is not configured (missing API key or publication ID)' }
  }
  try {
    const bhRes = await fetch(
      `https://api.beehiiv.com/v2/publications/${process.env.BEEHIIV_PUBLICATION_ID}/posts`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.BEEHIIV_API_KEY}`,
        },
        body: JSON.stringify({
          title,
          subtitle: excerpt || '',
          content: body,
          status: 'confirmed',
          send_at: new Date().toISOString(),
        }),
      }
    )
    if (bhRes.ok) return { sent: true }
    const errText = await bhRes.text()
    console.error('Beehiiv send error:', bhRes.status, errText)
    return { sent: false, error: `Beehiiv rejected the post (${bhRes.status}): ${errText.slice(0, 300)}` }
  } catch (e: any) {
    console.error('Beehiiv send error:', e)
    return { sent: false, error: e.message || 'Network error reaching Beehiiv' }
  }
}
