import { createClient } from '@/lib/supabase/server'
import GatedDownloadCard from '@/components/ui/GatedDownloadCard'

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
              Free, practical downloads to help you make better decisions in your food business — just pop in your email.
            </p>
          </div>

          {!decisionTools || decisionTools.length === 0 ? (
            <div className="card border-dashed p-10 text-center max-w-[480px] mx-auto">
              <p className="text-[14px] text-muted">Nothing here yet — check back soon.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {decisionTools.map(t => (
                <GatedDownloadCard
                  key={t.id}
                  title={t.title}
                  description={t.description}
                  fileUrl={t.file_url}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
