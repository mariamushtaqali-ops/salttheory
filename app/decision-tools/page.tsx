import { createClient } from '@/lib/supabase/server'

export default async function DecisionToolsPage() {
  const supabase = createClient()
  const { data: decisionTools } = await supabase
    .from('decision_tools')
    .select('id, title, description, file_url')
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  return (
    <div className="bg-cream min-h-screen">
      <section className="py-16">
        <div className="max-w-[1000px] mx-auto px-6">
          <div className="text-center mb-10">
            <div className="eyebrow justify-center mb-3">Free resources</div>
            <h1 className="font-serif text-[clamp(28px,4vw,42px)] text-ink">Decision Tools</h1>
            <p className="text-[15px] text-muted mt-3 max-w-[560px] mx-auto leading-relaxed">
              Free, practical downloads to help you make better decisions in your food business — no signup required.
            </p>
          </div>

          {!decisionTools || decisionTools.length === 0 ? (
            <div className="card border-dashed p-10 text-center max-w-[480px] mx-auto">
              <p className="text-[14px] text-muted">Nothing here yet — check back soon.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {decisionTools.map(t => (
                <a key={t.id} href={t.file_url} target="_blank" rel="noopener noreferrer"
                  className="card p-5 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <svg viewBox="0 0 40 40" className="w-9 h-9 mb-3" fill="none">
                    <rect x="8" y="4" width="24" height="32" rx="3" fill="none" stroke="#E96B3C" strokeWidth="2"/>
                    <path d="M22 4v8h8" fill="none" stroke="#E96B3C" strokeWidth="2"/>
                    <line x1="13" y1="22" x2="27" y2="22" stroke="#E96B3C" strokeWidth="2" strokeLinecap="round"/>
                    <line x1="13" y1="27" x2="23" y2="27" stroke="#E96B3C" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <h3 className="font-serif text-[18px] text-ink mb-1.5">{t.title}</h3>
                  {t.description && (
                    <p className="text-[13px] text-muted leading-relaxed mb-4 flex-1">{t.description}</p>
                  )}
                  <span className="text-[13px] font-semibold text-orange mt-auto">Download →</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
