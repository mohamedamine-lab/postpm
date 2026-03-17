'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

const TONES = [
  { id: 'thought-leader', label: '🧠 Thought Leader', desc: 'Authoritative, insightful' },
  { id: 'storyteller', label: '📖 Storyteller', desc: 'Narrative, engaging' },
  { id: 'practical', label: '🔧 Practical', desc: 'How-to, actionable' },
  { id: 'contrarian', label: '🔥 Hot Take', desc: 'Bold, opinionated' },
  { id: 'celebration', label: '🎉 Win/Milestone', desc: 'Celebrating success' },
  { id: 'lesson', label: '💡 Lesson Learned', desc: 'Honest reflection' },
];

const EXAMPLES = [
  {
    title: 'Migration project win',
    input: 'Just finished migrating our data warehouse from on-prem SQL Server to Snowflake. 2TB of data, 450 tables, zero downtime. Took 4 months instead of the planned 6.',
    tone: 'celebration',
  },
  {
    title: 'Dashboard lesson',
    input: 'Spent 3 weeks building a 15-tab executive dashboard. CEO looked at it for 10 seconds and asked "but what should I do about it?". Rebuilt it as a single page with 4 KPIs and recommended actions. Everyone uses it now.',
    tone: 'lesson',
  },
  {
    title: 'Data quality take',
    input: 'We stopped our entire BI roadmap for 2 months to fix data quality. Revenue attribution was off by 23%. Sales team was making decisions on wrong numbers. Nobody wanted to pause features but it was the right call.',
    tone: 'contrarian',
  },
];

const FEATURES = [
  { icon: '⚡', title: '30 seconds', desc: 'Paste what happened, get 3 ready-to-post drafts' },
  { icon: '🎯', title: 'Data PM native', desc: 'Understands migrations, dashboards, KPIs, stakeholder management' },
  { icon: '📊', title: '6 tones', desc: 'Thought leader, storyteller, practical, hot take, celebration, lesson' },
  { icon: '✏️', title: 'Edit & refine', desc: 'Tweak any draft, regenerate, or change tone' },
  { icon: '📋', title: 'One-click copy', desc: 'Copy to clipboard, paste into LinkedIn, done' },
  { icon: '🔄', title: 'Iteration', desc: 'Not happy? Regenerate with different angles' },
];

const STATS = [
  { value: '30s', label: 'Per post' },
  { value: '3', label: 'Draft options' },
  { value: '6', label: 'Tone styles' },
  { value: '∞', label: 'Better than blank page' },
];

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className="fixed bottom-6 right-6 bg-brand-accent text-white px-5 py-3 rounded-xl shadow-2xl z-50 animate-[slideIn_0.3s_ease]">
      {message}
    </div>
  );
}

function AppSection() {
  const [input, setInput] = useState('');
  const [tone, setTone] = useState('thought-leader');
  const [role, setRole] = useState('');
  const [posts, setPosts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [toast, setToast] = useState('');
  const [generationCount, setGenerationCount] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('postpm_count');
    const savedDate = localStorage.getItem('postpm_date');
    const today = new Date().toISOString().split('T')[0];
    if (savedDate === today && saved) {
      setGenerationCount(parseInt(saved));
    } else {
      localStorage.setItem('postpm_date', today);
      localStorage.setItem('postpm_count', '0');
    }
  }, []);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    if (input.trim().length < 20) { setError('Give us a bit more to work with — at least a sentence or two.'); return; }
    if (generationCount >= 5) { setError('You\'ve hit the free limit (5/day). Upgrade to Pro for unlimited posts!'); return; }

    setLoading(true);
    setError('');
    setNote('');
    setPosts([]);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: input.trim(), tone, role: role.trim() }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); setLoading(false); return; }
      if (data.note) setNote(data.note);
      if (data.posts && data.posts.length > 0) {
        setPosts(data.posts);
        const newCount = generationCount + 1;
        setGenerationCount(newCount);
        localStorage.setItem('postpm_count', String(newCount));
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setToast('Copied to clipboard! 📋');
  };

  const loadExample = (ex: typeof EXAMPLES[0]) => {
    setInput(ex.input);
    setTone(ex.tone);
  };

  return (
    <section id="app" className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="text-center mb-10">
        <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-3 text-brand-text">Create your post</h2>
        <p className="text-brand-muted">Paste what happened → pick a tone → get 3 drafts</p>
      </div>

      {/* Examples */}
      <div className="mb-8">
        <p className="text-xs text-brand-tertiary mb-3 uppercase tracking-wider font-medium">Try an example:</p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button key={ex.title} onClick={() => loadExample(ex)}
              className="text-xs px-3 py-1.5 rounded-lg bg-brand-surface border border-brand-border text-brand-muted hover:text-brand-text hover:border-brand-accent/40 transition">
              {ex.title}
            </button>
          ))}
        </div>
      </div>

      {/* Input form */}
      <div className="bg-brand-surface border border-brand-border rounded-2xl p-5 sm:p-8 space-y-6">
        {/* Textarea */}
        <div>
          <label className="block text-sm font-medium text-brand-text mb-2">What happened?</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 'Just finished migrating our data warehouse from on-prem to Snowflake. 2TB, 450 tables, zero downtime. 4 months instead of 6.'"
            rows={4}
            maxLength={2000}
            className="w-full px-4 py-3 rounded-xl bg-brand-base border border-brand-border text-brand-text placeholder-brand-tertiary focus:outline-none focus:border-brand-accent transition resize-y min-h-[100px]"
          />
          <p className="text-xs text-brand-tertiary mt-1 text-right">{input.length}/2000</p>
        </div>

        {/* Role (optional) */}
        <div>
          <label className="block text-sm font-medium text-brand-text mb-2">Your role <span className="text-brand-tertiary font-normal">(optional — helps personalize)</span></label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Data PM, BI Manager, Analytics Lead"
            className="w-full px-4 py-3 rounded-xl bg-brand-base border border-brand-border text-brand-text placeholder-brand-tertiary focus:outline-none focus:border-brand-accent transition"
          />
        </div>

        {/* Tone selector */}
        <div>
          <label className="block text-sm font-medium text-brand-text mb-3">Tone</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {TONES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTone(t.id)}
                className={`text-left px-4 py-3 rounded-xl border transition text-sm ${
                  tone === t.id
                    ? 'bg-brand-accent/10 border-brand-accent/50 text-brand-text'
                    : 'bg-brand-base border-brand-border text-brand-muted hover:border-brand-border-bright'
                }`}
              >
                <span className="font-medium">{t.label}</span>
                <p className="text-xs text-brand-tertiary mt-0.5">{t.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Generate button */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-brand-tertiary">
            {5 - generationCount > 0 ? `${5 - generationCount} free generations left today` : 'Free limit reached'}
          </p>
          <button
            onClick={handleGenerate}
            disabled={loading || !input.trim()}
            className="bg-brand-accent hover:bg-brand-accent-bright text-white font-semibold px-8 py-3.5 rounded-xl transition disabled:opacity-40 shadow-lg shadow-brand-accent/20 flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
                Generating...
              </>
            ) : 'Generate 3 drafts →'}
          </button>
        </div>

        {error && (
          <div className="bg-brand-rose/10 border border-brand-rose/20 rounded-xl px-4 py-3 text-sm text-brand-rose">
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {posts.length > 0 && (
        <div ref={resultsRef} className="mt-10 space-y-6">
          <h3 className="text-xl font-bold text-brand-text">Your drafts</h3>
          {note && (
            <div className="bg-brand-warning/10 border border-brand-warning/20 rounded-xl px-4 py-3 text-sm text-brand-warning">
              ℹ️ {note}
            </div>
          )}
          {posts.map((post, i) => (
            <div key={i} className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden group hover:border-brand-accent/30 transition">
              <div className="flex items-center justify-between px-5 py-3 border-b border-brand-border bg-brand-base">
                <span className="text-sm font-medium text-brand-muted">Draft {i + 1}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-brand-tertiary">{post.split(/\s+/).length} words</span>
                  <button
                    onClick={() => handleCopy(post)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-brand-accent text-white font-medium hover:bg-brand-accent-bright transition"
                  >
                    📋 Copy
                  </button>
                </div>
              </div>
              <div className="p-5 sm:p-6">
                <div className="whitespace-pre-wrap text-sm text-brand-text leading-relaxed">
                  {post}
                </div>
              </div>
            </div>
          ))}
          <div className="text-center pt-4">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="text-brand-accent hover:text-brand-accent-bright text-sm font-medium transition"
            >
              🔄 Not quite right? Generate again
            </button>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </section>
  );
}

export default function Home() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-brand-base">
      {/* Nav */}
      <nav className={`fixed top-0 left-0 right-0 px-4 sm:px-6 py-4 z-50 transition-all duration-300 ${
        scrolled ? 'bg-brand-base/80 backdrop-blur-xl border-b border-brand-border/50' : 'bg-transparent'
      }`}>
        <div className="flex items-center justify-between max-w-6xl mx-auto w-full">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">✍️</span>
            <span className="text-xl font-heading font-bold tracking-tight">
              <span className="text-brand-accent">Post</span><span className="text-brand-text">PM</span>
            </span>
          </Link>
          <div className="flex items-center gap-3 sm:gap-5">
            <a href="#features" className="hidden sm:inline text-sm text-brand-muted hover:text-brand-text transition">Features</a>
            <a href="#pricing" className="hidden sm:inline text-sm text-brand-muted hover:text-brand-text transition">Pricing</a>
            <a href="#app" className="bg-brand-accent hover:bg-brand-accent-bright text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition shadow-lg shadow-brand-accent/20">
              Start writing →
            </a>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 animated-gradient" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-brand-accent/[0.08] rounded-full blur-[150px]" />
          <div className="absolute top-2/3 right-1/4 w-[300px] h-[300px] bg-brand-rose/[0.05] rounded-full blur-[100px]" />

          <div className="relative flex flex-col items-center justify-center px-4 sm:px-6 text-center max-w-4xl mx-auto py-20 z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-surface/80 text-brand-accent text-xs font-medium mb-8 border border-brand-border">
              <span>✦</span> Built for Data PMs & Analysts
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05] mb-6">
              You know you should<br />
              post on LinkedIn.<br />
              <span className="text-brand-accent">Now you will.</span>
            </h1>

            <p className="text-lg sm:text-xl text-brand-muted mb-10 max-w-2xl leading-relaxed">
              Paste what happened in your project — get 3 polished LinkedIn posts in 30 seconds.
              No more staring at a blank page.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <a href="#app" className="bg-brand-accent hover:bg-brand-accent-bright text-white font-semibold px-8 py-4 rounded-xl transition text-lg shadow-xl shadow-brand-accent/25 hover:shadow-brand-accent/40 hover:-translate-y-0.5">
                Write my first post →
              </a>
            </div>
            <p className="text-xs text-brand-tertiary">No account needed · 5 free posts/day · 30 seconds</p>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-20 w-full max-w-2xl">
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="font-heading text-3xl font-extrabold text-brand-text">{s.value}</p>
                  <p className="text-sm text-brand-muted mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Before/After */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-3 text-brand-text">Before → After</h2>
            <p className="text-brand-muted">Real input, real output</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-brand-surface border border-brand-border rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs px-3 py-1 rounded-full bg-brand-rose/10 text-brand-rose font-medium">Before</span>
                <span className="text-xs text-brand-tertiary">What you type</span>
              </div>
              <p className="text-sm text-brand-muted leading-relaxed italic">
                &ldquo;Spent 3 weeks building a 15-tab executive dashboard. CEO looked at it for 10 seconds and asked &lsquo;but what should I do about it?&rsquo;. Rebuilt as single page with 4 KPIs and recommended actions. Everyone uses it now.&rdquo;
              </p>
            </div>
            <div className="bg-brand-surface border border-brand-accent/20 rounded-2xl p-6 glow-accent">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs px-3 py-1 rounded-full bg-brand-accent/10 text-brand-accent font-medium">After</span>
                <span className="text-xs text-brand-tertiary">What PostPM generates</span>
              </div>
              <div className="text-sm text-brand-text leading-relaxed space-y-3">
                <p className="font-semibold">I built a 15-tab dashboard that nobody used. Here&apos;s what I learned. 🧵</p>
                <p>Three weeks of work. 15 tabs. Custom filters. Drill-downs. The works.</p>
                <p>Our CEO opened it, scrolled for 10 seconds, and asked:</p>
                <p className="text-brand-accent font-medium">&ldquo;But what should I DO about it?&rdquo;</p>
                <p>That one sentence changed how I think about analytics forever.</p>
                <p>I rebuilt the entire thing as ONE page:</p>
                <p>→ 4 KPIs that matter<br/>→ Trend arrows (up/down/flat)<br/>→ Recommended actions for each metric<br/>→ One decision prompt at the top</p>
                <p>Result? 100% executive adoption. Weekly review meetings cut from 60 to 20 minutes.</p>
                <p className="text-brand-muted">The lesson: Your stakeholders don&apos;t want data. They want decisions.</p>
                <p className="text-brand-tertiary">#DataAnalytics #BusinessIntelligence #DataPM</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-3 text-brand-text">
              Built for people who ship,<br />not people who write
            </h2>
            <p className="text-brand-muted">You&apos;re great at data projects. Let us handle the posts.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-brand-surface border border-brand-border rounded-2xl p-5 hover:border-brand-accent/30 transition group">
                <span className="text-2xl mb-3 block">{f.icon}</span>
                <h3 className="font-heading font-semibold text-brand-text mb-1">{f.title}</h3>
                <p className="text-sm text-brand-muted">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-3 text-brand-text">Three steps. Thirty seconds.</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-8 sm:gap-12">
            {[
              { step: '1', title: 'Paste what happened', desc: 'A project win, a lesson, a hot take, a milestone. Raw notes are perfect.' },
              { step: '2', title: 'Pick a tone', desc: 'Thought leader, storyteller, practical how-to, hot take, celebration, or lesson learned.' },
              { step: '3', title: 'Copy & post', desc: 'Get 3 drafts. Pick your favorite, copy it, paste into LinkedIn. Done.' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 rounded-full bg-brand-accent/10 border-2 border-brand-accent/30 text-brand-accent font-heading font-bold text-xl flex items-center justify-center mx-auto mb-5">
                  {s.step}
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2 text-brand-text">{s.title}</h3>
                <p className="text-sm text-brand-muted leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* App */}
        <AppSection />

        {/* Pricing */}
        <section id="pricing" className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-3 text-brand-text">Simple pricing</h2>
            <p className="text-brand-muted">Start free. Upgrade when LinkedIn becomes a habit.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div className="bg-brand-surface border border-brand-border rounded-2xl p-8">
              <h3 className="font-heading font-bold text-xl mb-1 text-brand-text">Free</h3>
              <p className="text-sm text-brand-muted mb-6">Get started</p>
              <div className="mb-8">
                <span className="font-heading text-4xl font-extrabold text-brand-text">€0</span>
                <span className="text-brand-tertiary text-sm ml-1">forever</span>
              </div>
              <ul className="space-y-3 mb-8">
                {['5 generations/day', '6 tone styles', 'Copy to clipboard', 'No account needed'].map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-brand-muted">
                    <span className="text-brand-accent mt-0.5">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="#app" className="block w-full py-3 rounded-xl font-semibold text-sm text-center bg-brand-elevated hover:bg-brand-border text-brand-text border border-brand-border transition">
                Start free
              </a>
            </div>
            <div className="bg-brand-accent/[0.06] border border-brand-accent/40 rounded-2xl p-8 relative glow-accent">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-accent text-white text-xs font-semibold px-4 py-1 rounded-full">Coming Soon</div>
              <h3 className="font-heading font-bold text-xl mb-1 text-brand-text">Pro</h3>
              <p className="text-sm text-brand-muted mb-6">For serious LinkedIn builders</p>
              <div className="mb-8">
                <span className="font-heading text-4xl font-extrabold text-brand-text">€9</span>
                <span className="text-brand-tertiary text-sm ml-1">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {['Unlimited generations', 'All 6 tone styles', 'Post history & drafts', 'Hashtag optimization', 'Best time to post', 'Priority support'].map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-brand-muted">
                    <span className="text-brand-accent mt-0.5">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="#waitlist" className="block w-full py-3 rounded-xl font-semibold text-sm text-center bg-brand-accent hover:bg-brand-accent-bright text-white shadow-lg shadow-brand-accent/20 transition">
                Join waitlist
              </a>
            </div>
          </div>
        </section>

        {/* Waitlist */}
        <WaitlistSection />

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-4 text-brand-text">
            Your next LinkedIn post<br />is 30 seconds away.
          </h2>
          <p className="text-brand-muted mb-8 max-w-lg mx-auto">
            Stop overthinking. Start posting. Your data career will thank you.
          </p>
          <a href="#app" className="inline-block bg-brand-accent hover:bg-brand-accent-bright text-white font-semibold px-8 py-4 rounded-xl transition text-lg shadow-xl shadow-brand-accent/25 hover:-translate-y-0.5">
            Write my first post →
          </a>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-brand-border/50 px-4 sm:px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">✍️</span>
            <span className="text-lg font-heading font-bold">
              <span className="text-brand-accent">Post</span><span className="text-brand-text">PM</span>
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-brand-muted">
            <a href="#features" className="hover:text-brand-text transition">Features</a>
            <a href="#pricing" className="hover:text-brand-text transition">Pricing</a>
            <a href="#app" className="hover:text-brand-text transition">Create Post</a>
            <a href="https://datapm-toolkit-v12.vercel.app" target="_blank" rel="noopener" className="hover:text-brand-text transition">DataPM</a>
            <span>© 2026 PostPM</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function WaitlistSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      setSubmitted(true);
    } catch { /* ignore */ }
    setLoading(false);
  };

  return (
    <section id="waitlist" className="max-w-lg mx-auto px-4 sm:px-6 py-16 text-center">
      <h2 className="font-heading text-2xl font-bold mb-2 text-brand-text">Get notified when Pro launches</h2>
      <p className="text-brand-muted text-sm mb-8">Unlimited posts, history, hashtag optimization, and more.</p>
      {submitted ? (
        <div className="bg-brand-accent/10 border border-brand-accent/20 rounded-2xl p-6">
          <p className="text-brand-accent font-medium text-lg mb-1">✓ You&apos;re on the list!</p>
          <p className="text-brand-muted text-sm">We&apos;ll let you know when Pro is ready.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input type="email" required placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl bg-brand-surface border border-brand-border text-brand-text placeholder-brand-tertiary focus:outline-none focus:border-brand-accent transition" />
          <button type="submit" disabled={loading}
            className="bg-brand-accent hover:bg-brand-accent-bright text-white font-semibold px-6 py-3 rounded-xl transition disabled:opacity-50 shadow-lg shadow-brand-accent/20">
            {loading ? '...' : 'Join'}
          </button>
        </form>
      )}
    </section>
  );
}
