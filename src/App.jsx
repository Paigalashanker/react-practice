import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Cloud, Database, Layers3, Sparkles } from 'lucide-react';
import './App.css';

const CloudExplorer = lazy(() => import('./features/cloud-explorer/CloudExplorer.tsx'));
const DeepLearningExplorer = lazy(() => import('./features/deep-learning-explorer/DeepLearningExplorer.tsx'));
const BigDataExplorer = lazy(() => import('./features/big-data-explorer/BigDataExplorer.tsx'));
const NLPExplorer = lazy(() => import('./features/nlp-explorer/NLPExplorer.tsx'));
const ExplorersHubPage = lazy(() => import('./features/explorers-hub/ExplorersHubPage.tsx'));
const InteractiveExplorersBanner = lazy(() => import('./features/explorers-hub/InteractiveExplorersBanner.tsx'));

function SiteLayout() {
  return (
    <BrowserRouter>
      <div className="site-shell">
        <header className="site-header">
          <Link className="brand" to="/" aria-label="CampusVault home">
            <span className="brand-mark"><Layers3 size={19} /></span>
            <span>Campus<span className="brand-accent">Vault</span></span>
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            <NavLink to="/" end>Discover</NavLink>
            <NavLink to="/explorers">Explorers</NavLink>
            <NavLink to="/cloud-explorer">Cloud Explorer</NavLink>
            <NavLink to="/nlp-explorer" aria-label="Natural Language Processing Explorer">NLP Explorer</NavLink>
          </nav>
          <Link className="header-cta" to="/cloud-explorer">
            Start exploring <ArrowRight size={15} />
          </Link>
        </header>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explorers" element={<Suspense fallback={<PageLoading />}><ExplorersHubPage /></Suspense>} />
          <Route path="/cloud-explorer" element={<Suspense fallback={<PageLoading />}><CloudExplorer /></Suspense>} />
          <Route path="/deep-learning-explorer" element={<Suspense fallback={<PageLoading />}><DeepLearningExplorer /></Suspense>} />
          <Route path="/big-data-explorer" element={<Suspense fallback={<PageLoading />}><BigDataExplorer /></Suspense>} />
          <Route path="/nlp-explorer" element={<Suspense fallback={<PageLoading />}><NLPExplorer /></Suspense>} />
          <Route path="*" element={<Navigate to="/explorers" replace />} />
        </Routes>
        <footer className="site-footer">
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark"><Layers3 size={16} /></span>
            <span>Campus<span className="brand-accent">Vault</span></span>
          </Link>
          <span>Built for curious minds. Learn by exploring.</span>
        </footer>
      </div>
    </BrowserRouter>
  );
}

function HomePage() {
  return (
    <main className="home-page">
      <div className="home-intro">
        <div className="eyebrow"><Sparkles size={14} /> CAMPUSVAULT LEARNING SPACES</div>
        <h1>Complex systems,<br /><span>made tangible.</span></h1>
        <p>Explore cloud, learning models, data platforms, and language systems — by interacting with them.</p>
      </div>
      <Suspense fallback={<div className="banner-loading">Loading live simulations…</div>}><InteractiveExplorersBanner /></Suspense>
      <section className="home-track-list">
        <div className="home-track-heading">        <span>FOUR WAYS IN</span><Link to="/explorers">Explore all labs <ArrowRight size={14} /></Link></div>
        <div className="home-track-links">
          <Link to="/cloud-explorer"><Cloud size={17} /><span><strong>Cloud Computing for AI</strong><small>Cloud architecture, AI services &amp; security</small></span><ArrowRight size={14} /></Link>
          <Link to="/deep-learning-explorer"><BrainCircuit size={17} /><span><strong>Deep Learning</strong><small>Neural networks, CNNs &amp; recurrent models</small></span><ArrowRight size={14} /></Link>
          <Link to="/big-data-explorer"><Database size={17} /><span><strong>Big Data Analytics</strong><small>HDFS, Spark, streaming &amp; governance</small></span><ArrowRight size={14} /></Link>
          <Link to="/nlp-explorer"><BrainCircuit size={17} /><span><strong>Natural Language Processing</strong><small>Tokenize, parse, attend, and translate</small></span><ArrowRight size={14} /></Link>
        </div>
      </section>
      <div className="home-footnote"><span className="footnote-line" /> Learn by following what moves <span className="footnote-line" /></div>
    </main>
  );
}

function PageLoading() {
  return <main className="route-loading">Opening interactive space…</main>;
}

export default function App() {
  return <SiteLayout />;
}
