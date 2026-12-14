import { useState, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Compass, Sparkles } from 'lucide-react';
import { ActionButton, ChoiceGroup, SimCard, UnitWorkspace } from '../cloud-explorer/components';
import { FormulaDrawer, Meter, ProbabilityBars, SentenceSandbox } from './NLPCommon';

const CORPUS = [
  'the language model learns from text',
  'the student studies language and models',
  'a transformer reads the language context',
];
const VOCABULARY = ['the', 'language', 'transformer', 'model', 'student', 'context'];

function TfIdfLab() {
  const [term, setTerm] = useState('the');
  const rows = CORPUS.map((document, index) => {
    const words = document.split(' ');
    const termFrequency = words.filter(word => word === term).length;
    const documentFrequency = CORPUS.filter(text => text.split(' ').includes(term)).length;
    const idf = Math.log(1 + CORPUS.length / (1 + documentFrequency));
    return { label: `Document ${index + 1}`, count: termFrequency, score: termFrequency * idf, documentFrequency };
  });
  const df = rows[0]?.documentFrequency ?? 0;
  return <div className="nlp-lab-grid">
    <SimCard title="Click a word in the tiny document collection">
      <div className="nlp-corpus">
        {CORPUS.map((document, index) => <div key={document}><span>DOC {index + 1}</span><p>{document.split(' ').map((word, wordIndex) =>
          <button key={`${word}-${wordIndex}`} className={term === word ? 'term-highlight' : ''} onClick={() => setTerm(word)}>{word}</button>)}</p></div>)}
      </div>
      <div className="nlp-word-presets">{VOCABULARY.map(word => <button key={word} className={term === word ? 'selected' : ''} onClick={() => setTerm(word)}>{word}</button>)}</div>
      <FormulaDrawer title="Peek under the hood · TF-IDF">
        <code>TF-IDF(term, doc) = term frequency × log(1 + documents / (1 + documents containing term))</code>
      </FormulaDrawer>
    </SimCard>
    <SimCard title="Same counts, different importance">
      <div className="nlp-mode-pair"><div><span>BAG OF WORDS</span><strong>{rows.reduce((sum, row) => sum + row.count, 0)} raw hits</strong><small>Every appearance counts equally.</small></div>
        <div><span>TF-IDF</span><strong>{df === CORPUS.length ? 'Low importance' : 'Useful clue'}</strong><small>{df} of {CORPUS.length} documents contain “{term}”.</small></div></div>
      <div className="nlp-tfidf-bars">
        {rows.map(row => <div key={row.label} className="nlp-tfidf-row"><span>{row.label}</span><div className="nlp-tfidf-track"><i style={{ width: `${Math.min(100, row.score * 85)}%` }} /></div><strong className="tabular">{row.score.toFixed(2)}</strong></div>)}
      </div>
      <div className="nlp-callout"><BarChart3 size={15} /><p>“The” appears everywhere, so it tells us little about one document. “Transformer” is rarer, so it can be a stronger clue.</p></div>
    </SimCard>
  </div>;
}

type Point = { x: number; y: number };
const START_POINTS: Record<string, Point> = {
  King: { x: 25, y: 30 }, Queen: { x: 53, y: 30 }, Man: { x: 25, y: 63 }, Woman: { x: 53, y: 63 },
  Apple: { x: 78, y: 77 }, Mango: { x: 87, y: 85 }, Delhi: { x: 77, y: 18 }, India: { x: 86, y: 27 },
};

function VectorSpace() {
  const [positions, setPositions] = useState(START_POINTS);
  const [dragging, setDragging] = useState('');
  const [selected, setSelected] = useState('King');
  const [arithmetic, setArithmetic] = useState(false);
  const [neighbors, setNeighbors] = useState(false);
  const movePin = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, (event.clientX - bounds.left) / bounds.width * 100));
    const y = Math.max(5, Math.min(95, (event.clientY - bounds.top) / bounds.height * 100));
    setPositions(current => ({ ...current, [dragging]: { x, y } }));
  };
  const pins = Object.entries(positions);
  return <div className="nlp-lab-grid">
    <SimCard title="Move words around their neighbors">
      <div className="nlp-vector-map" onPointerMove={movePin} onPointerUp={() => setDragging('')} onPointerLeave={() => setDragging('')}>
        {arithmetic && <svg className="nlp-vector-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Vector arithmetic diagram">
          <motion.path d={`M${positions.King.x},${positions.King.y} L${positions.Queen.x},${positions.Queen.y} L${positions.Woman.x},${positions.Woman.y} L${positions.Man.x},${positions.Man.y}`}
            fill="none" stroke="#D97706" strokeWidth="0.7" strokeDasharray="2 1" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
        </svg>}
        {pins.map(([word, point]) => <button key={word} className={`nlp-vector-pin ${selected === word ? 'pin-selected' : ''} ${neighbors && ['Queen', 'Woman'].includes(word) ? 'pin-neighbor' : ''}`}
          style={{ left: `${point.x}%`, top: `${point.y}%` }} onClick={() => setSelected(word)}
          onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setDragging(word); }}
          aria-label={`Move or select ${word}`}>{word}</button>)}
        <span className="nlp-map-axis nlp-axis-x">meaning dimension A →</span><span className="nlp-map-axis nlp-axis-y">meaning dimension B ↑</span>
      </div>
      <div className="nlp-sim-actions">
        <ActionButton onClick={() => { setArithmetic(value => !value); setNeighbors(true); }}>Show Vector Arithmetic</ActionButton>
        <button className="nlp-light-button" onClick={() => { setPositions(START_POINTS); setArithmetic(false); setNeighbors(false); }}>Reset map</button>
      </div>
      <FormulaDrawer title="Peek under the hood · word vectors">
        <code>King − Man + Woman ≈ Queen · cosine similarity compares vector directions, not word spelling.</code>
      </FormulaDrawer>
    </SimCard>
    <SimCard title="Meaning neighbors">
      <div className="nlp-selected-word"><Compass size={17} /><span>Selected pin</span><strong>{selected}</strong></div>
      <div className="nlp-neighbor-list">
        {(selected === 'King' || selected === 'Queen' || selected === 'Man' || selected === 'Woman'
          ? [{ word: 'Queen', score: arithmetic ? 96 : 72 }, { word: 'Woman', score: 68 }, { word: 'Man', score: 54 }]
          : [{ word: 'Mango', score: 82 }, { word: 'India', score: 44 }, { word: 'Delhi', score: 39 }])
          .map(item => <Meter key={item.word} label={item.word} value={item.score} caption={`cosine similarity · ${item.score / 100}`} />)}
      </div>
      <div className="nlp-callout"><Sparkles size={15} /><p>Nearby pins have similar contexts. Move a pin and notice how meaning becomes a place in a map.</p></div>
    </SimCard>
  </div>;
}

function NgramPlayground() {
  const [model, setModel] = useState<'Unigram' | 'Bigram' | 'Trigram'>('Bigram');
  const [sentence, setSentence] = useState('students learn natural');
  const [unseen, setUnseen] = useState(false);
  const lastWord = sentence.trim().toLowerCase().split(/\s+/).at(-1) ?? '';
  const contextGuess: Record<string, string> = { natural: 'processing', students: 'learn', learn: 'language', language: 'models', the: 'student' };
  const firstGuess = contextGuess[lastWord] ?? (model === 'Unigram' ? 'the' : model === 'Bigram' ? 'language' : 'processing');
  const distribution = model === 'Unigram'
    ? [{ label: 'the', value: 42 }, { label: 'a', value: 25 }, { label: 'language', value: 18 }]
    : model === 'Bigram'
      ? [{ label: 'language', value: 58 }, { label: 'models', value: 25 }, { label: 'together', value: 12 }]
      : [{ label: 'processing', value: 73 }, { label: 'models', value: 17 }, { label: 'systems', value: 8 }];
  distribution[0] = { ...distribution[0], label: firstGuess };
  const probabilities = unseen ? { raw: 0, smoothed: 1 / 12 * 100 } : { raw: 73, smoothed: 74 };
  return <div className="nlp-lab-grid">
    <SimCard title="Give a model a prefix">
      <SentenceSandbox value={sentence} onChange={setSentence} label="Prefix · what has been said so far?" />
      <ChoiceGroup label="N-gram context size" options={['Unigram', 'Bigram', 'Trigram'] as const} value={model} onChange={setModel} />
      <div className="nlp-context-window"><span>CONTEXT WINDOW</span><strong>{model === 'Unigram' ? 'last 0 words' : model === 'Bigram' ? 'last 1 word' : 'last 2 words'}</strong>
        <small>{sentence.trim().split(/\s+/).slice(model === 'Trigram' ? -2 : model === 'Bigram' ? -1 : undefined).join(' ') || 'no context yet'}</small>
      </div>
      <FormulaDrawer title="Peek under the hood · N-gram counts">
        <code>P(next | context) = count(context + next) ÷ count(context)</code>
      </FormulaDrawer>
    </SimCard>
    <SimCard title="Compare likely next words">
      <ProbabilityBars items={distribution} title={`${model} guesses`} />
      <button className={`nlp-unseen-button ${unseen ? 'active' : ''}`} onClick={() => setUnseen(value => !value)}>
        {unseen ? 'Reset seen phrase' : 'Test unseen phrase'}
      </button>
      <div className="nlp-smoothing">
        <div><span>Without smoothing</span><strong className="tabular">{probabilities.raw}%</strong><small>{unseen ? 'Unseen sequence = zero chance' : 'Seen sequence has a count'}</small></div>
        <div><span>Add-1 Laplace smoothing</span><strong className="tabular">{probabilities.smoothed.toFixed(1)}%</strong><small>Adding one lets unseen phrases keep a small chance.</small></div>
      </div>
      <FormulaDrawer title="Peek under the hood · Add-1">
        <code>P(next | context) = (count + 1) ÷ (context count + vocabulary size)</code>
      </FormulaDrawer>
    </SimCard>
  </div>;
}

export default function Unit2EmbeddingsLM() {
  return <UnitWorkspace number="02" title="Words, vectors & language models"
    summary="See how text becomes useful counts, geometric meanings, and predictions about what comes next."
    concepts={[
      { title: 'Bag of words vs. TF-IDF', description: 'Word counts show what appears; TF-IDF turns down common words and lifts distinctive ones.', content: <TfIdfLab /> },
      { title: 'Word2Vec semantic space', description: 'Word vectors place words with similar usage near each other in a moveable meaning map.', content: <VectorSpace /> },
      { title: 'N-gram next-word predictor', description: 'N-grams guess the next word from a short prefix, while smoothing gives unseen phrases a chance.', content: <NgramPlayground /> },
    ]} />;
}
