/// <reference types="vite/client" />
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, Check, ChevronDown,
  CircleHelp, CloudUpload, Download, FileText, Filter, Headphones,
  Home, Layers3, Menu, MessageSquareText, Search, ShieldAlert, SlidersHorizontal,
  Smile, Sparkles, Tag, Truck, Upload, X, PackageCheck,
  CircleAlert, LoaderCircle, CalendarDays, ChartNoAxesCombined, RefreshCw,
} from 'lucide-react';

// The public Pages demo uses the supplied examples. File analysis requires the local API.
const hostedDemo = import.meta.env.MODE === 'pages';

type Sentiment = 'positive' | 'neutral' | 'negative';
type Review = { id: string; date: string; review: string; product: string; category: string; sentiment: Sentiment; confidence: number };
type TimelineItem = { period: string; positive: number; neutral: number; negative: number };
type Topic = { id: string; title: string; description: string; changePct: number; mentions: number; keywords: string[]; sentiment: Sentiment; examples: string[] };
type AlertItem = { id: string; title: string; period: string; changePp: number; severity: 'high' | 'medium'; description: string; topicIds: string[]; evidence: string[] };
type AnalysisData = { source: 'demo' | 'ai'; reviewCount: number; positivePct: number; neutralPct: number; negativePct: number; netSentiment: number; timeline: TimelineItem[]; topics: Topic[]; alerts: AlertItem[]; reviews: Review[]; analyzedAt?: string; model?: string };

const demoTimeline: TimelineItem[] = [
  { period: 'Jan', positive: 72, neutral: 19, negative: 9 },
  { period: 'Feb', positive: 69, neutral: 20, negative: 11 },
  { period: 'Mar', positive: 49, neutral: 23, negative: 28 },
  { period: 'Apr', positive: 51, neutral: 24, negative: 25 },
  { period: 'May', positive: 55, neutral: 24, negative: 21 },
  { period: 'Jun', positive: 56, neutral: 24, negative: 20 },
];

const demoReviews: Review[] = [
  { id: 'r1', date: '2026-06-28', review: 'Delivery was late and the outer box arrived damaged.', product: 'Wireless Earbuds', category: 'Electronics', sentiment: 'negative', confidence: 0.97 },
  { id: 'r2', date: '2026-06-27', review: 'Excellent sound quality and surprisingly fast delivery. Very happy.', product: 'Wireless Earbuds', category: 'Electronics', sentiment: 'positive', confidence: 0.99 },
  { id: 'r3', date: '2026-06-26', review: 'The product is fine, but the battery life is just average.', product: 'Wireless Earbuds', category: 'Electronics', sentiment: 'neutral', confidence: 0.84 },
  { id: 'r4', date: '2026-06-26', review: 'Customer support has not replied to my replacement request.', product: 'Smart Bottle', category: 'Home & Living', sentiment: 'negative', confidence: 0.96 },
  { id: 'r5', date: '2026-06-24', review: 'Comfortable to use every day. It feels well made.', product: 'Running Shoes', category: 'Apparel', sentiment: 'positive', confidence: 0.98 },
  { id: 'r6', date: '2026-06-22', review: 'Package tracking stopped updating for four days.', product: 'Smart Bottle', category: 'Home & Living', sentiment: 'negative', confidence: 0.93 },
  { id: 'r7', date: '2026-06-20', review: 'Great quality for the price and the instructions were clear.', product: 'Smart Bottle', category: 'Home & Living', sentiment: 'positive', confidence: 0.98 },
  { id: 'r8', date: '2026-06-18', review: 'Works as advertised. Nothing especially impressive or wrong.', product: 'Running Shoes', category: 'Apparel', sentiment: 'neutral', confidence: 0.88 },
  { id: 'r9', date: '2026-06-15', review: 'The earbuds stopped charging after one week. Disappointed.', product: 'Wireless Earbuds', category: 'Electronics', sentiment: 'negative', confidence: 0.98 },
  { id: 'r10', date: '2026-06-12', review: 'Really thoughtful packaging and a lovely customer experience.', product: 'Smart Bottle', category: 'Home & Living', sentiment: 'positive', confidence: 0.99 },
  { id: 'r11', date: '2026-06-10', review: 'Shipping took much longer than the estimated delivery date.', product: 'Running Shoes', category: 'Apparel', sentiment: 'negative', confidence: 0.97 },
  { id: 'r12', date: '2026-06-08', review: 'Decent product, but the price could be lower.', product: 'Wireless Earbuds', category: 'Electronics', sentiment: 'neutral', confidence: 0.81 },
];

const demoTopics: Topic[] = [
  { id: 'delivery', title: 'Delivery issues', description: 'Shipping delays, tracking gaps and damaged packages', changePct: 32, mentions: 248, keywords: ['delayed', 'shipping', 'package'], sentiment: 'negative', examples: [demoReviews[0].review, demoReviews[5].review, demoReviews[10].review] },
  { id: 'quality', title: 'Product quality', description: 'Durability concerns and inconsistent build quality', changePct: 28, mentions: 176, keywords: ['quality', 'defect', 'broken'], sentiment: 'negative', examples: [demoReviews[8].review, 'The hinge became loose after just a few uses.', 'The finish looks different from the product photos.'] },
  { id: 'support', title: 'Customer support', description: 'Response times and replacement follow-up', changePct: 18, mentions: 124, keywords: ['support', 'response', 'service'], sentiment: 'negative', examples: [demoReviews[3].review, 'I still have not received a reply from the help desk.', 'The replacement process was confusing.'] },
  { id: 'value', title: 'Value for money', description: 'Price expectations and perceived product value', changePct: 12, mentions: 89, keywords: ['price', 'expensive', 'cost'], sentiment: 'neutral', examples: [demoReviews[11].review, 'It is good, but similar products cost less.', 'The quality is fair for what I paid.'] },
];

const demoAlerts: AlertItem[] = [
  { id: 'a1', title: 'Negative sentiment climbed sharply', period: 'Mar 2026', changePp: 17, severity: 'high', description: 'Negative feedback rose from 11% to 28% compared with the previous period.', topicIds: ['delivery', 'quality'], evidence: [demoReviews[0].review, demoReviews[8].review, demoReviews[5].review] },
  { id: 'a2', title: 'Delivery complaints are accelerating', period: 'Apr 2026', changePp: 8, severity: 'medium', description: 'Delivery-related mentions increased alongside delayed orders and tracking complaints.', topicIds: ['delivery'], evidence: [demoReviews[10].review, demoReviews[5].review] },
];

const initialData: AnalysisData = { source: 'demo', reviewCount: 12482, positivePct: 56, neutralPct: 24, negativePct: 20, netSentiment: 36, timeline: demoTimeline, topics: demoTopics, alerts: demoAlerts, reviews: demoReviews };

function formatPct(n: number) { return `${Number.isInteger(n) ? n : n.toFixed(1)}%`; }
function prettyDate(d: string) { const date = new Date(`${d}T12:00:00`); return Number.isNaN(date.getTime()) ? d : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
function sentimentLabel(s: Sentiment) { return s[0].toUpperCase() + s.slice(1); }

function MiniSpark({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values), min = Math.min(...values), range = max - min || 1;
  const pts = values.map((v, i) => `${i * (100 / (values.length - 1))},${24 - ((v - min) / range) * 19}`).join(' ');
  return <svg className="sparkline" viewBox="0 0 100 28" aria-hidden="true"><polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function TrendChart({ data, selected, onSelect }: { data: TimelineItem[]; selected: number; onSelect: (i: number) => void }) {
  const chartData = data.length ? data : demoTimeline;
  return <div className="trend-chart">
    <div className="chart-legend"><span><i className="legend-dot positive-dot"/>Positive</span><span><i className="legend-dot neutral-dot"/>Neutral</span><span><i className="legend-dot negative-dot"/>Negative</span></div>
    <div className="chart-plot">
      <div className="y-labels"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div>
      <ResponsiveSentimentSvg data={chartData} selected={selected} onSelect={onSelect} />
    </div>
  </div>;
}

function ResponsiveSentimentSvg({ data, selected, onSelect }: { data: TimelineItem[]; selected: number; onSelect: (i: number) => void }) {
  const width = 680, height = 222, left = 14, right = 14, top = 12, bottom = 24;
  const innerW = width - left - right, innerH = height - top - bottom;
  const y = (v: number) => top + innerH - (v / 100) * innerH;
  const x = (i: number) => left + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const makePath = (key: 'positive' | 'neutral' | 'negative') => data.map((d, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(d[key])}`).join(' ');
  return <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Sentiment trends over time">
    {[0, 25, 50, 75, 100].map(v => <line key={v} x1={left} x2={width - right} y1={y(v)} y2={y(v)} className="chart-grid" />)}
    {data.map((d, i) => <line key={`v-${d.period}`} x1={x(i)} x2={x(i)} y1={top} y2={height - bottom} className="chart-grid chart-grid-v" />)}
    <path d={`${makePath('positive')} L ${x(data.length - 1)} ${height - bottom} L ${x(0)} ${height - bottom} Z`} fill="url(#positiveFill)" />
    <defs><linearGradient id="positiveFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#66d7a0" stopOpacity=".16"/><stop offset="100%" stopColor="#66d7a0" stopOpacity="0"/></linearGradient></defs>
    <path d={makePath('positive')} className="chart-line line-positive" />
    <path d={makePath('neutral')} className="chart-line line-neutral" />
    <path d={makePath('negative')} className="chart-line line-negative" />
    {data.map((d, i) => <g key={d.period} onClick={() => onSelect(i)} className="chart-point-group" tabIndex={0} role="button" aria-label={`${d.period}: ${d.negative}% negative sentiment`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onSelect(i); }}>
      <circle cx={x(i)} cy={y(d.positive)} r={selected === i ? 5 : 3.2} className={`chart-point positive-point ${selected === i ? 'point-selected' : ''}`} />
      <circle cx={x(i)} cy={y(d.neutral)} r={selected === i ? 5 : 3.2} className={`chart-point neutral-point ${selected === i ? 'point-selected' : ''}`} />
      <circle cx={x(i)} cy={y(d.negative)} r={selected === i ? 5 : 3.2} className={`chart-point negative-point ${selected === i ? 'point-selected' : ''}`} />
    </g>)}
    {data.map((d, i) => <text key={`m-${d.period}`} x={x(i)} y={height - 4} textAnchor="middle" className={`chart-month ${selected === i ? 'chart-month-active' : ''}`}>{d.period}</text>)}
  </svg>;
}

function Donut({ positive, neutral, negative, totalReviews }: { positive: number; neutral: number; negative: number; totalReviews: number }) {
  const total = Math.max(positive + neutral + negative, 1);
  const p = positive / total * 100, n = (positive + neutral) / total * 100;
  return <div className="donut-wrap"><div className="donut" style={{ background: `conic-gradient(var(--green) 0 ${p}%, var(--amber) ${p}% ${n}%, var(--coral) ${n}% 100%)` }}><div className="donut-center"><strong>{(totalReviews >= 1000 ? `${(totalReviews / 1000).toFixed(1)}k` : totalReviews.toLocaleString()).replace('.0k', 'k')}</strong><span>reviews</span></div></div></div>;
}

function App() {
  const [data, setData] = useState<AnalysisData>(initialData);
  const [selectedPoint, setSelectedPoint] = useState(2);
  const [productFilter, setProductFilter] = useState('All products');
  const [categoryFilter, setCategoryFilter] = useState('All categories');
  const [periodFilter, setPeriodFilter] = useState('Monthly');
  const [activePanel, setActivePanel] = useState('Overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [lastUploadedFile, setLastUploadedFile] = useState<File | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [dashboardNavOpen, setDashboardNavOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dashboardRef = useRef<HTMLElement | null>(null);

  const productOptions = useMemo(() => ['All products', ...new Set(data.reviews.map(r => r.product).filter(Boolean))], [data.reviews]);
  const categoryOptions = useMemo(() => ['All categories', ...new Set(data.reviews.map(r => r.category).filter(Boolean))], [data.reviews]);
  const visibleReviews = useMemo(() => data.reviews.filter(r =>
    (productFilter === 'All products' || r.product === productFilter) &&
    (categoryFilter === 'All categories' || r.category === categoryFilter) &&
    (!selectedTopic || data.topics.find(t => t.id === selectedTopic)?.examples.some(e => e === r.review) || data.topics.find(t => t.id === selectedTopic)?.keywords.some(k => r.review.toLowerCase().includes(k))) &&
    (!searchTerm || r.review.toLowerCase().includes(searchTerm.toLowerCase()) || r.product.toLowerCase().includes(searchTerm.toLowerCase()))
  ), [data, productFilter, categoryFilter, selectedTopic, searchTerm]);

  const handleFile = async (file?: File, groupByOverride?: string) => {
    if (hostedDemo || !file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) { setUploadError(true); setUploadMessage('Please choose a CSV file.'); return; }
    setUploadBusy(true); setUploadError(false); setUploadMessage('Uploading feedback and analysing sentiment…');
    try {
      const body = new FormData(); body.append('file', file); const grouping = groupByOverride || periodFilter; body.append('group_by', grouping === 'Weekly' ? 'week' : grouping === 'Daily' ? 'day' : 'month');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/analyze`, { method: 'POST', body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'Analysis failed. Check that the Python API is running.');
      setData(result as AnalysisData); setLastUploadedFile(file); setSelectedPoint(Math.max(0, (result.timeline?.length || 1) - 1)); setProductFilter('All products'); setCategoryFilter('All categories'); setSelectedTopic(null); setActivePanel('Overview');
      setUploadError(false); setUploadMessage(`Analysis complete — ${Number(result.reviewCount).toLocaleString()} reviews processed using ${result.model || 'the sentiment model'}.`); setShowUpload(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not analyse that file.';
      setUploadError(true); setUploadMessage(`${message} You can keep exploring the labelled demo data while the API is unavailable.`);
    } finally { setUploadBusy(false); }
  };

  const resetDemo = () => { setData(initialData); setLastUploadedFile(null); setSelectedPoint(2); setProductFilter('All products'); setCategoryFilter('All categories'); setSelectedTopic(null); setSearchTerm(''); setUploadMessage(hostedDemo ? 'Demo data restored.' : 'Demo data restored. Upload a CSV to run real AI analysis.'); setUploadError(false); };
  const goDashboard = () => dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const navItems = [
    { label: 'Overview', icon: Home }, { label: 'Sentiment Trends', icon: ChartNoAxesCombined }, { label: 'Topic Explorer', icon: Layers3 }, { label: 'Feedback', icon: MessageSquareText }, { label: 'Alerts', icon: Bell },
  ];
  const selectedTrend = data.timeline[Math.min(selectedPoint, data.timeline.length - 1)] || demoTimeline[2];
  const selectedPeriodName = selectedTrend.period;

  const changePanel = (label: string) => {
    setActivePanel(label); setMobileNavOpen(false); setDashboardNavOpen(false);
    if (label === 'Upload Data') { setShowUpload(true); return; }
    const target = label === 'Overview' ? 'workspace-top' : label === 'Sentiment Trends' ? 'trend-panel' : label === 'Topic Explorer' ? 'topics-panel' : label === 'Feedback' ? 'feedback-panel' : 'alerts-panel';
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return <div className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/><div className="grain" aria-hidden="true"/>
    <header className="site-nav">
      <a className="wordmark" href="#top" aria-label="Sentra home"><span className="wordmark-orb"/><span>SENTRA</span><small>Customer intelligence</small></a>
      <nav className="top-links" aria-label="Main navigation">
        <a href="#top">Overview</a><a href="#features">Features</a><a href="#workflow">How it works</a><a href="#insights">Insights</a>
      </nav>
      <div className="nav-actions"><span className={`source-pill ${data.source === 'ai' ? 'source-pill-live' : ''}`}><i/> {data.source === 'ai' ? 'AI ANALYSIS' : 'DEMO MODE'}</span><button className="button button-outline nav-launch" onClick={goDashboard}>Launch Analyzer <ArrowRight size={15}/></button><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen(v => !v)}><Menu size={19}/></button></div>
    </header>
    <AnimatePresence>{mobileNavOpen && <motion.div className="mobile-nav-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}><a href="#top" onClick={() => setMobileNavOpen(false)}>Overview</a><a href="#features" onClick={() => setMobileNavOpen(false)}>Features</a><a href="#workflow" onClick={() => setMobileNavOpen(false)}>How it works</a><a href="#insights" onClick={() => setMobileNavOpen(false)}>Insights</a></motion.div>}</AnimatePresence>

    <main>
      <section className="hero" id="top">
        <div className="stars stars-a"/><div className="stars stars-b"/><div className="hero-aurora"/><div className="hero-scene"/>
        <div className="hero-callout"><span className="callout-line"/><span>Real feedback.<br/>Deeper insights.<br/>Better decisions.</span><ChartNoAxesCombined size={26}/></div>
        <div className="hero-scroll"><span>SCROLL TO DISCOVER</span><i/></div>
        <motion.div className="hero-content" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.16, delayChildren: .18 } } }}>
          <motion.div className="eyebrow" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: .7 } } }}><span/> SENTIMENT, SEEN DIFFERENTLY <span/></motion.div>
          <motion.h1 variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: .95, ease: [0.22, 1, 0.36, 1] } } }}>Every customer signal<br/><em>tells a story.</em></motion.h1>
          <motion.p variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: .7 } } }}>Transform customer feedback into meaningful insights with AI.<br className="desktop-break"/> Track sentiment trends, uncover emerging topics, and understand what drives change.</motion.p>
          <motion.div className="hero-actions" variants={{ hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0, transition: { duration: .7 } } }}>
            <button className="button button-primary" onClick={goDashboard}>Explore dashboard <ArrowRight size={16}/></button>
            <a className="watch-link" href="#workflow"><span className="play-icon">▷</span> Discover the workflow</a>
          </motion.div>
        </motion.div>
        <motion.div className="hero-statbar" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .65 }}>
          <StatItem icon={<MessageSquareText/>} value={data.reviewCount.toLocaleString()} label="Total feedback" foot="+18%" tone="gold"/>
          <StatItem icon={<Smile/>} value={formatPct(data.positivePct)} label="Positive sentiment" foot="+6%" tone="green"/>
          <StatItem icon={<Smile/>} value={formatPct(data.neutralPct)} label="Neutral sentiment" foot="steady" tone="amber"/>
          <StatItem icon={<Smile/>} value={formatPct(data.negativePct)} label="Negative sentiment" foot={`${data.negativePct > 20 ? '↑' : '↓'} trend`} tone="coral"/>
        </motion.div>
      </section>

      <section className="workspace-section" ref={dashboardRef} id="dashboard">
        <div className="workspace-shell">
          <aside className={`sidebar ${dashboardNavOpen ? 'sidebar-open' : ''}`}>
            <a href="#top" className="sidebar-brand"><span className="brand-spark">✦</span><span>SENTRA</span></a>
            <div className="sidebar-label">WORKSPACE</div>
            <div className="sidebar-menu">{navItems.map(item => { const Icon = item.icon; return <button key={item.label} className={`sidebar-item ${activePanel === item.label ? 'active' : ''}`} onClick={() => changePanel(item.label)}><Icon size={17}/><span>{item.label}</span>{item.label === 'Alerts' && <b className="nav-count">2</b>}</button>; })}
              <button className={`sidebar-item ${activePanel === 'Upload Data' ? 'active' : ''}`} onClick={() => changePanel('Upload Data')}><CloudUpload size={17}/><span>{hostedDemo ? 'CSV guide' : 'Upload data'}</span></button>
            </div>
            <div className="sidebar-bottom"><div className="sidebar-help"><CircleHelp size={16}/><span>How to read insights</span><ArrowRight size={14}/></div><div className="user-mini"><div className="avatar">S</div><div><strong>Sentra workspace</strong><small>{data.source === 'ai' ? 'AI analysis session' : 'Sample environment'}</small></div><button aria-label="Reset demo data" title="Reset demo data" onClick={resetDemo}><RefreshCw size={14}/></button></div></div>
          </aside>

          <div className="workspace-main" id="workspace-top">
            <div className="workspace-mobile-head"><a className="wordmark mini-wordmark" href="#top"><span className="wordmark-orb"/><span>SENTRA</span></a><button className="mobile-menu" onClick={() => setDashboardNavOpen(v => !v)} aria-label="Open dashboard navigation"><Menu size={19}/></button></div>
            <div className="dashboard-head">
              <div><div className="section-kicker"><span className="status-dot"/> CUSTOMER INTELLIGENCE</div><h2>{activePanel === 'Topic Explorer' ? 'Topic explorer' : activePanel === 'Sentiment Trends' ? 'Sentiment trends' : activePanel === 'Feedback' ? 'Feedback explorer' : activePanel === 'Alerts' ? 'Signal alerts' : 'Your overview'}</h2><p>Understand the mood behind every customer conversation.</p></div>
              <div className="head-actions"><span className="last-updated"><i/> {data.source === 'ai' ? 'AI analysis complete' : 'Demo data'} </span><button className="button button-outline upload-top" onClick={() => setShowUpload(true)}>{hostedDemo ? <FileText size={15}/> : <Upload size={15}/>} {hostedDemo ? 'CSV guide' : 'Upload data'}</button></div>
            </div>
            <div className="filter-row">
              <label className="select-wrap"><CalendarDays size={15}/><select disabled={hostedDemo} value={periodFilter} onChange={e => { const next = e.target.value; setPeriodFilter(next); if (lastUploadedFile) void handleFile(lastUploadedFile, next); else setUploadMessage('Demo trends are monthly by design. Upload a CSV to analyse daily, weekly or monthly trends.'); }} aria-label="Time grouping"><option>Monthly</option><option>Weekly</option><option>Daily</option></select><ChevronDown size={14}/></label>
              <label className="select-wrap"><SlidersHorizontal size={15}/><select aria-label="Product filter" value={productFilter} onChange={e => setProductFilter(e.target.value)}>{productOptions.map(p => <option key={p}>{p}</option>)}</select><ChevronDown size={14}/></label>
              <label className="select-wrap"><Filter size={15}/><select aria-label="Category filter" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>{categoryOptions.map(c => <option key={c}>{c}</option>)}</select><ChevronDown size={14}/></label>
              <button className="icon-button" title="Reset demo data" aria-label="Reset data" onClick={resetDemo}><RefreshCw size={15}/></button>
            </div>

            {data.source === 'demo' && <div className="demo-notice"><Sparkles size={14}/><span><strong>Demo environment</strong> · {hostedDemo ? 'Explore sample reviews here. Run Sentra locally to analyse your own files.' : 'Metrics are illustrative. Upload a CSV to run real sentiment analysis.'}</span><button onClick={() => setShowUpload(true)}>{hostedDemo ? 'Local setup' : 'Try your data'} <ArrowRight size={13}/></button></div>}
            {uploadMessage && <div className={`inline-message ${uploadError ? 'message-error' : ''}`}><span>{uploadError ? <CircleAlert size={15}/> : <Check size={15}/>}</span><p>{uploadMessage}</p><button aria-label="Dismiss message" onClick={() => setUploadMessage('')}><X size={14}/></button></div>}

            <div className="metric-grid">
              <MetricCard icon={<MessageSquareText size={18}/>} label="Total feedback" value={data.reviewCount.toLocaleString()} trend="18.2%" trendUp helper="vs. previous period" tone="blue" spark={[35, 46, 41, 57, 52, 70, 68, 82]}/>
              <MetricCard icon={<Smile size={18}/>} label="Positive sentiment" value={formatPct(data.positivePct)} trend="6.4%" trendUp helper="vs. previous period" tone="green" spark={[62, 56, 59, 48, 52, 43, 45, 38]}/>
              <MetricCard icon={<Activity size={18}/>} label="Neutral sentiment" value={formatPct(data.neutralPct)} trend="1.2%" trendUp={false} helper="vs. previous period" tone="amber" spark={[42, 46, 41, 44, 40, 42, 38, 40]}/>
              <MetricCard icon={<ShieldAlert size={18}/>} label="Negative sentiment" value={formatPct(data.negativePct)} trend={`${data.negativePct > 20 ? '+' : '−'}8.1%`} trendUp={false} helper="needs attention" tone="coral" spark={[22, 20, 34, 30, 43, 36, 50, 46]}/>
            </div>

            <div className="dashboard-grid main-grid">
              <motion.section className="panel trend-panel" id="trend-panel" layout>
                <div className="panel-head"><div><span className="panel-icon gold"><ChartNoAxesCombined size={16}/></span><div><h3>Sentiment over time</h3><p>How customer opinion shifts across each period</p></div></div><button className="text-button" onClick={() => setActivePanel('Sentiment Trends')}>Explore trends <ArrowRight size={13}/></button></div>
                <div className="chart-selected"><span className="selected-period"><i/> {selectedPeriodName} · selected period</span><span className="selected-negative"><ArrowUpRight size={14}/>{formatPct(selectedTrend.negative)} negative</span></div>
                <TrendChart data={data.timeline} selected={selectedPoint} onSelect={setSelectedPoint}/>
                <div className="chart-foot"><span><i className="foot-dot"/> {data.timeline.length} periods analysed</span><span>Click any point to investigate</span></div>
              </motion.section>
              <motion.section className="panel distribution-panel" layout>
                <div className="panel-head"><div><span className="panel-icon violet"><Activity size={16}/></span><div><h3>Sentiment mix</h3><p>Share of analysed feedback</p></div></div><button className="tiny-more" aria-label="Sentiment mix details">···</button></div>
                <div className="distribution-content"><Donut positive={data.positivePct} neutral={data.neutralPct} negative={data.negativePct} totalReviews={data.reviewCount}/><div className="distribution-legend"><LegendRow label="Positive" value={data.positivePct} color="green"/><LegendRow label="Neutral" value={data.neutralPct} color="amber"/><LegendRow label="Negative" value={data.negativePct} color="coral"/></div></div>
                <div className="net-sentiment"><div><span>Net sentiment score</span><CircleHelp size={13}/></div><strong className={data.netSentiment >= 0 ? 'score-good' : 'score-bad'}>{data.netSentiment > 0 ? '+' : ''}{data.netSentiment}</strong><span className="net-caption">Positive % − Negative %</span></div>
              </motion.section>
            </div>

            <div className="dashboard-grid secondary-grid" id="insights">
              <motion.section className="panel topics-panel" id="topics-panel" layout>
                <div className="panel-head"><div><span className="panel-icon amber"><Layers3 size={16}/></span><div><h3>Emerging topics</h3><p>What customers are talking about</p></div></div><button className="text-button" onClick={() => { setActivePanel('Topic Explorer'); setSelectedTopic(null); }}>All topics <ArrowRight size={13}/></button></div>
                <div className="topic-list">{data.topics.slice(0, 4).map((topic, i) => <motion.button layout key={topic.id} className={`topic-card ${selectedTopic === topic.id ? 'topic-selected' : ''}`} onClick={() => { setSelectedTopic(selectedTopic === topic.id ? null : topic.id); setActivePanel('Topic Explorer'); }} whileHover={{ y: -3 }} whileTap={{ scale: .99 }}><div className={`topic-icon topic-icon-${i % 4}`}>{i === 0 ? <Truck size={18}/> : i === 1 ? <PackageCheck size={18}/> : i === 2 ? <Headphones size={18}/> : <Tag size={18}/>}</div><div className="topic-text"><div className="topic-title-row"><strong>{topic.title}</strong><span className="topic-change">+{Math.round(topic.changePct)}%</span></div><p>{topic.description}</p><div className="keyword-row">{topic.keywords.slice(0, 3).map(k => <span key={k}>{k}</span>)}</div></div><ArrowRight className="topic-arrow" size={15}/></motion.button>)}</div>
                {selectedTopic && <div className="topic-detail"><div><strong>{data.topics.find(t => t.id === selectedTopic)?.title}</strong><button onClick={() => setSelectedTopic(null)} aria-label="Clear topic"><X size={14}/></button></div><p>{data.topics.find(t => t.id === selectedTopic)?.examples[0] || 'No supporting review available for this topic.'}</p><span>Selected topic filters the feedback list below.</span></div>}
              </motion.section>
              <motion.section className="panel alerts-panel" id="alerts-panel" layout>
                <div className="panel-head"><div><span className="panel-icon coral"><Bell size={16}/></span><div><h3>Signals to investigate</h3><p>Changes worth a closer look</p></div></div><span className="alert-count">{data.alerts.length} active</span></div>
                <div className="alert-list">{data.alerts.slice(0, 3).map(alert => <button className="alert-row" key={alert.id} onClick={() => setSelectedAlert(alert)}><span className={`alert-symbol ${alert.severity}`}><ArrowUpRight size={17}/></span><span className="alert-copy"><strong>{alert.title}</strong><small>{alert.period} <i/> {alert.changePp > 0 ? '+' : ''}{alert.changePp} percentage points</small></span><ArrowRight size={14} className="alert-chevron"/></button>)}</div>
                <div className="alert-bottom"><span className="status-pulse"/><span>Monitoring sentiment changes</span><button onClick={() => setActivePanel('Alerts')}>View all <ArrowRight size={12}/></button></div>
              </motion.section>
            </div>

            <motion.section className="panel feedback-panel" id="feedback-panel" layout>
              <div className="panel-head feedback-head"><div><span className="panel-icon blue"><MessageSquareText size={16}/></span><div><h3>Customer feedback</h3><p>Real words behind the numbers</p></div></div><div className="feedback-tools"><label className="search-box"><Search size={14}/><input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search reviews" aria-label="Search reviews"/></label><button className="text-button download-button" onClick={() => exportReviews(visibleReviews)}><Download size={14}/> Export</button></div></div>
              <div className="table-scroll"><table className="feedback-table"><thead><tr><th>Customer review</th><th>Product</th><th>Sentiment</th><th>Confidence</th><th>Date</th></tr></thead><tbody>{visibleReviews.slice(0, 6).map(review => <tr key={review.id}><td><div className="review-cell"><span className={`review-sentiment-icon ${review.sentiment}`}>{review.sentiment === 'positive' ? <Smile size={15}/> : review.sentiment === 'negative' ? <ArrowDownRight size={15}/> : <Activity size={15}/>}</span><span>{review.review}</span></div></td><td className="product-cell">{review.product}</td><td><span className={`sentiment-badge ${review.sentiment}`}><i/>{sentimentLabel(review.sentiment)}</span></td><td><span className="confidence-value">{formatPct(review.confidence * 100)}</span></td><td className="date-cell">{prettyDate(review.date)}</td></tr>)}</tbody></table>{visibleReviews.length === 0 && <div className="empty-state"><Search size={24}/><strong>No reviews match these filters</strong><span>Try another search or clear the topic filter.</span><button className="text-button" onClick={() => { setSelectedTopic(null); setSearchTerm(''); setProductFilter('All products'); setCategoryFilter('All categories'); }}>Clear filters</button></div>}</div>
              <div className="table-footer"><span>Showing <strong>{Math.min(visibleReviews.length, 6)}</strong> of <strong>{visibleReviews.length}</strong> matching reviews</span><button className="text-button" onClick={() => setActivePanel('Feedback')}>Open feedback explorer <ArrowRight size={13}/></button></div>
            </motion.section>
            <footer className="workspace-footer"><span>© 2026 SENTRA <i/> Customer intelligence, made clearer.</span><span><span className="secure-dot"/> {data.source === 'ai' ? 'Local AI analysis' : 'Illustrative demo data'} <i/> Built for better decisions</span></footer>
          </div>
        </div>
      </section>

      <section className="feature-section" id="features">
        <div className="section-intro"><div className="eyebrow"><span/> FROM SIGNAL TO CLARITY <span/></div><h2>Feedback has a pulse.<br/><em>Find what moves it.</em></h2><p>More than a sentiment score. A clearer view of how customer experiences evolve—and what deserves your attention.</p></div>
        <div className="feature-grid">
          <FeatureCard number="01" icon={<Activity size={19}/>} title="See the shift" text="Follow positive, neutral and negative sentiment across time. Spot the moments that change the bigger picture."/>
          <FeatureCard number="02" icon={<Layers3 size={19}/>} title="Find the theme" text="Surface recurring topics and emerging complaints across products and categories, without losing the context."/>
          <FeatureCard number="03" icon={<MessageSquareText size={19}/>} title="Keep the evidence" text="Move from a signal to the original customer reviews that help explain what may be happening."/>
        </div>
      </section>
      <section className="closing-section" id="workflow"><div className="closing-glow"/><div className="closing-content"><span className="eyebrow"><span/> THE NEXT STEP IS CLEARER <span/></span><h2>Listen to the signal.<br/><em>Understand the story.</em></h2><p>Bring your feedback together and discover what changed, when it changed, and which voices deserve a closer look.</p><button className="button button-primary" onClick={() => { goDashboard(); setTimeout(() => setShowUpload(true), 450); }}>{hostedDemo ? 'Get the local version' : 'Analyze your feedback'} <ArrowRight size={16}/></button></div></section>
      <footer className="site-footer"><a className="wordmark" href="#top"><span className="wordmark-orb"/><span>SENTRA</span><small>Customer intelligence</small></a><span>Signals, understood.</span><a href="#top">Back to top ↑</a></footer>
    </main>

    <AnimatePresence>{showUpload && <Modal onClose={() => setShowUpload(false)}><div className="modal-heading"><div className="modal-icon"><CloudUpload size={20}/></div><div><span className="section-kicker">DATA WORKSPACE</span><h3>{hostedDemo ? 'Analyse your own reviews' : 'Bring your feedback'}</h3><p>{hostedDemo ? 'This website uses example data and accepts no uploads.' : 'Upload a timestamped CSV to run sentiment analysis.'}</p></div><button className="modal-close" onClick={() => setShowUpload(false)} aria-label="Close upload dialog"><X size={17}/></button></div>
      {hostedDemo ? (
        <div className="upload-dropzone">
          <div className="upload-orbit"><FileText size={24}/></div>
          <strong>Run Sentra on your computer</strong>
          <span>Start the React app and Python service, then open Upload data in your local dashboard.</span>
          <a className="button button-outline" href="https://github.com/suhaspatil1502/Sentra-AI#1-start-the-frontend">View setup instructions <ArrowRight size={15}/></a>
          <small>CSV columns include <code>date</code> and <code>review</code>.</small>
        </div>
      ) : <div className="upload-dropzone" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void handleFile(e.dataTransfer.files[0]); }}><div className="upload-orbit"><CloudUpload size={24}/></div><strong>Drop your CSV here</strong><span>or choose a file from your computer</span><button className="button button-outline" onClick={() => inputRef.current?.click()} disabled={uploadBusy}>{uploadBusy ? <LoaderCircle size={15} className="spin"/> : <FileText size={15}/>} Browse CSV</button><small>Required columns: <code>date</code>, <code>review</code> · Optional: <code>product</code>, <code>category</code></small><input ref={inputRef} type="file" accept=".csv,text/csv" hidden onChange={e => void handleFile(e.target.files?.[0])}/></div>}
      <div className="csv-example"><div><FileText size={17}/><div><strong>Not ready with a dataset?</strong><span>Download a small sample to see the expected format.</span></div></div><a href={import.meta.env.BASE_URL + 'sample_feedback.csv'} download>Download sample <Download size={13}/></a></div>
      {uploadBusy && <div className="upload-progress"><div/><span>Preparing feedback and running the sentiment model…</span></div>}{uploadMessage && <div className={`modal-status ${uploadError ? 'modal-status-error' : ''}`}>{uploadError ? <CircleAlert size={15}/> : <Check size={15}/>}<span>{uploadMessage}</span></div>}
      {!hostedDemo && <div className="modal-note"><CircleHelp size={14}/><span>Your file is sent to the local FastAPI service. The AI model downloads on first use. For privacy, use data you are authorised to process.</span></div>}
    </Modal>}</AnimatePresence>
    <AnimatePresence>{selectedAlert && <Modal onClose={() => setSelectedAlert(null)}><div className="modal-heading"><div className="modal-icon alert-modal-icon"><ShieldAlert size={20}/></div><div><span className="section-kicker">SIGNAL INVESTIGATION · {selectedAlert.period}</span><h3>{selectedAlert.title}</h3><p>{selectedAlert.description}</p></div><button className="modal-close" onClick={() => setSelectedAlert(null)} aria-label="Close alert"><X size={17}/></button></div><div className="alert-stat"><div><span>Change in negative sentiment</span><strong>+{selectedAlert.changePp} <small>pp</small></strong><small>percentage points versus previous period</small></div><div className="alert-badge-large"><ArrowUpRight size={22}/></div></div><div className="evidence-title"><h4>Supporting feedback</h4><span>{selectedAlert.evidence.length} examples</span></div><div className="evidence-list">{selectedAlert.evidence.map((review, i) => <div className="evidence-item" key={`${selectedAlert.id}-${i}`}><span className="evidence-mark">“</span><p>{review}</p></div>)}</div><p className="causality-note"><CircleHelp size={14}/> These topics are associated with the observed change; the reviews alone do not prove causation.</p><button className="button button-primary full-button" onClick={() => { setSelectedAlert(null); setSelectedTopic(selectedAlert.topicIds[0] || null); document.getElementById('topics-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>Explore related topics <ArrowRight size={15}/></button></Modal>}</AnimatePresence>
  </div>;
}

function StatItem({ icon, value, label, foot, tone }: { icon: ReactNode; value: string; label: string; foot: string; tone: string }) {
  return <div className={`hero-stat hero-stat-${tone}`}><div className="hero-stat-icon">{icon}</div><div className="hero-stat-copy"><strong>{value}</strong><span>{label}</span></div><span className="hero-stat-foot">{foot}</span></div>;
}
function MetricCard({ icon, label, value, trend, trendUp, helper, tone, spark }: { icon: ReactNode; label: string; value: string; trend: string; trendUp: boolean; helper: string; tone: string; spark: number[] }) {
  return <motion.div className={`metric-card metric-${tone}`} whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 350, damping: 24 }}><div className="metric-top"><span className="metric-icon">{icon}</span><span className={`metric-trend ${trendUp ? 'trend-up' : 'trend-down'}`}>{trendUp ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>} {trend}</span></div><span className="metric-label">{label}</span><div className="metric-bottom"><strong>{value}</strong><MiniSpark values={spark} color={tone === 'green' ? '#60d5a1' : tone === 'amber' ? '#eeb45e' : tone === 'coral' ? '#ff7b70' : '#6fc8f4'}/></div><span className="metric-helper">{helper}</span></motion.div>;
}
function LegendRow({ label, value, color }: { label: string; value: number; color: string }) { return <div className="legend-row"><span><i className={`legend-dot ${color}-dot`}/>{label}</span><strong>{formatPct(value)}</strong><div className="legend-bar"><span className={color} style={{ width: `${value}%` }}/></div></div>; }
function FeatureCard({ number, icon, title, text }: { number: string; icon: ReactNode; title: string; text: string }) { return <motion.div className="feature-card" whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}><div className="feature-card-top"><span className="feature-icon">{icon}</span><span>{number}</span></div><h3>{title}</h3><p>{text}</p><span className="feature-arrow"><ArrowRight size={15}/></span></motion.div>; }
function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) { return <motion.div className="modal-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.div className="modal-card" onClick={e => e.stopPropagation()} initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .99 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}>{children}</motion.div></motion.div>; }
function exportReviews(reviews: Review[]) { const escape = (s: string) => `"${s.replace(/"/g, '""')}"`; const lines = ['date,review,product,category,sentiment,confidence', ...reviews.map(r => [r.date, r.review, r.product, r.category, r.sentiment, r.confidence].map(v => escape(String(v))).join(','))]; const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'sentra-feedback-export.csv'; a.click(); URL.revokeObjectURL(url); }

export default App;
