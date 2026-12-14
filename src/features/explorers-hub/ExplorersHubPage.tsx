import { motion } from 'framer-motion';
import { ArrowUpRight, Boxes, BrainCircuit, Cloud, Database, Network, ShieldCheck, TextSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import './explorers.css';

const labs = [
  {
    title: 'Cloud Computing for AI',
    subtitle: 'Cloud Explorer',
    description: 'Route workloads, provision compute, inspect managed AI services, and secure cloud-native model pipelines.',
    route: '/cloud-explorer',
    unitCount: '5 units · 18 concepts',
    icon: Cloud,
    number: '01',
    tags: ['Cloud architecture', 'AI services', 'Security & IAM'],
    accent: 'blue',
  },
  {
    title: 'Deep Learning',
    subtitle: 'Deep Learning Explorer',
    description: 'Move a CNN kernel, read loss curves, compare optimizers, and follow memory through recurrent gates.',
    route: '/deep-learning-explorer',
    unitCount: '5 units · 11 concepts',
    icon: BrainCircuit,
    number: '02',
    tags: ['Neural networks', 'CNN & ResNet', 'RNN / LSTM / GRU'],
    accent: 'amber',
  },
  {
    title: 'Big Data Analytics',
    subtitle: 'Big Data Explorer',
    description: 'Trace replicated HDFS blocks, advance Spark DAGs, shape streaming windows, and govern lakehouse data.',
    route: '/big-data-explorer',
    unitCount: '5 units · 10 concepts',
    icon: Database,
    number: '03',
    tags: ['HDFS & YARN', 'Spark & MLlib', 'Streaming & lineage'],
    accent: 'green',
  },
  {
    title: 'Natural Language Processing',
    subtitle: 'NLP Explorer · 23A33501 / 23A31501',
    description: 'Turn sentences into tokens, meanings, parse trees, attention maps, and translation paths you can inspect.',
    route: '/nlp-explorer',
    unitCount: '5 units · 12 concepts',
    icon: TextSearch,
    number: '04',
    tags: ['Tokenization & tagging', 'Embeddings & parsing', 'Transformers & ethics'],
    accent: 'amber',
  },
];

export default function ExplorersHubPage() {
  return <main className="explorers-hub">
    <div className="hub-breadcrumb"><span>LEARNING SPACES</span><span>/</span><strong>EXPLORERS</strong></div>
    <section className="hub-hero">
      <div className="hub-stamp"><Network size={14} /> JNTUA R23 · INTERACTIVE LABS</div>
      <h1>Learn by <span>tracing the system.</span></h1>
      <p>Pick a field of study. Open a live architecture, tune its controls, and see what changes hop by hop.</p>
      <div className="hub-hero-meta"><span><Boxes size={14} /> Four explorer tracks</span><span><ShieldCheck size={14} /> No quizzes. Just simulations.</span></div>
    </section>
    <section className="lab-grid" aria-label="Available interactive labs">
      {labs.map(lab => {
        const Icon = lab.icon;
        return <motion.div key={lab.route} className={`lab-card lab-${lab.accent}`}
          onPointerMove={event => {
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
            event.currentTarget.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
          }}
          whileHover={{ y: -3 }} whileTap={{ scale: .99 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
          <Link to={lab.route} className="lab-card-link">
            <div className="lab-card-top"><span className="lab-number">{lab.number}</span><Icon size={20} /><ArrowUpRight size={17} /></div>
            <span className="lab-subtitle">{lab.subtitle}</span>
            <h2>{lab.title}</h2>
            <p>{lab.description}</p>
            <div className="lab-tags">{lab.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            <div className="lab-card-bottom"><span>{lab.unitCount}</span><span>Open explorer <ArrowUpRight size={13} /></span></div>
          </Link>
        </motion.div>;
      })}
    </section>
    <section className="hub-note">
      <div className="hub-note-icon"><Network size={19} /></div>
      <div><strong>Made for active learning</strong><p>Drag the nodes. Adjust a parameter. Follow the packet until you can explain what the architecture is doing.</p></div>
    </section>
  </main>;
}
