import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, GitBranch, Layers3, RotateCcw, Sparkles } from 'lucide-react';
import { ActionButton, ChoiceGroup, PacketLog, SimCard, UnitWorkspace } from '../cloud-explorer/components';
import { ArchitectureCanvas, makeFlowEdges, makeFlowNodes } from '../explorers-hub/ArchitectureCanvas';
import { SentenceSandbox } from './NLPCommon';

function ParseBuilder() {
  const [sentence, setSentence] = useState('Ananya ordered masala dosa.');
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<'Constituency' | 'Dependency'>('Constituency');
  const parsedWords = sentence.trim().replace(/[.!?]/g, '').split(/\s+/).filter(Boolean);
  const subjectWord = parsedWords[0] ?? 'A student';
  const verbWord = parsedWords[1] ?? 'reads';
  const objectWords = parsedWords.slice(2).join(' ') || 'a book';
  const safeSentence = sentence.trim() || 'A student reads.';
  const parseRules = [
    `Start with the sentence: ${safeSentence}`,
    'CFG: S → NP + VP (a sentence has a subject phrase and an action phrase).',
    `CFG: NP → Noun (${subjectWord}) · VP → Verb (${verbWord}) + NP (${objectWords}).`,
    'Leaves are words; follow the tree back up to see the sentence structure.',
  ];
  const nodes = useMemo(() => {
    if (mode === 'Dependency') return makeFlowNodes([
      ['subject', subjectWord, 'subject · nsubj', 'source'],
      ['verb', verbWord, 'action · root', 'compute'],
      ['object', objectWords, 'object · dobj', 'output'],
    ]);
    const items: Array<[string, string, string, 'source' | 'compute' | 'output']> = [
      ['sentence', 'S · sentence', 'whole utterance', 'compute'],
      ['np', 'NP · noun phrase', subjectWord, 'source'],
      ['vp', 'VP · verb phrase', `${verbWord} ${objectWords}`, 'compute'],
    ];
    if (stage >= 3) items.push(['words', 'N · V · NP', `${subjectWord} · ${verbWord} · ${objectWords}`, 'output']);
    return makeFlowNodes(items);
  }, [mode, objectWords, stage, subjectWord, verbWord]);
  const edges = mode === 'Dependency'
    ? makeFlowEdges(['subject', 'verb', 'object'], stage > 0)
    : stage >= 2 ? makeFlowEdges(stage >= 3 ? ['sentence', 'np', 'vp', 'words'] : ['sentence', 'np', 'vp'], stage > 0) : [];
  const advance = () => setStage(value => Math.min(3, value + 1));
  return <div className="nlp-lab-grid">
    <SimCard title="Build the sentence tree one piece at a time">
      <SentenceSandbox value={sentence} onChange={value => { setSentence(value); setStage(0); }} />
      <ChoiceGroup label="Parse view" options={['Constituency', 'Dependency'] as const} value={mode} onChange={setMode} />
      <ArchitectureCanvas key={`${mode}-${stage}`} nodes={nodes} edges={edges} />
      <div className="nlp-sim-actions">
        <ActionButton onClick={advance}>{stage === 3 ? 'Parse complete' : 'Next parse step'}</ActionButton>
        <button className="nlp-light-button" onClick={() => setStage(0)}><RotateCcw size={12} /> Start over</button>
      </div>
    </SimCard>
    <SimCard title={mode === 'Constituency' ? 'Group words into phrases' : 'Follow who did what'}>
      <div className="nlp-parse-rule"><span>STEP {stage + 1} / 4</span><strong>{parseRules[stage]}</strong></div>
      {mode === 'Dependency' && <div className="nlp-dependency-summary"><span>{safeSentence.split(/\s+/)[0] ?? 'Subject'}</span><ArrowDown size={15} /><strong>subject → verb → object</strong></div>}
      <div className="nlp-callout"><Layers3 size={15} /><p>A constituency tree groups neighboring words into phrases. Dependency arrows connect each word to the word it depends on.</p></div>
      <PacketLog entries={mode === 'Dependency' ? ['find the main verb', 'attach the subject to its verb', 'attach the object to its verb'] : parseRules.slice(0, stage + 1)} />
    </SimCard>
  </div>;
}

const SENSES: Record<string, Array<{ clue: string; sentence: string; meaning: string; related: string[] }>> = {
  bank: [
    { clue: 'RIVER SIDE', sentence: 'We sat on the river bank and watched the water.', meaning: 'the land beside a river', related: ['river', 'water', 'sat'] },
    { clue: 'MONEY PLACE', sentence: 'Ananya visited the bank to deposit her savings.', meaning: 'a business that keeps and lends money', related: ['deposit', 'savings', 'visited'] },
  ],
  bat: [
    { clue: 'NIGHT ANIMAL', sentence: 'A bat flew out of the cave at dusk.', meaning: 'a flying mammal active at night', related: ['flew', 'cave', 'dusk'] },
    { clue: 'SPORTS GEAR', sentence: 'The batter lifted the bat and hit the ball.', meaning: 'a piece of equipment used to hit a ball', related: ['batter', 'hit', 'ball'] },
  ],
  apple: [
    { clue: 'FRUIT', sentence: 'She packed an apple for her afternoon snack.', meaning: 'a crisp fruit that grows on a tree', related: ['fruit', 'snack', 'packed'] },
    { clue: 'TECH COMPANY', sentence: 'Apple released a new phone at its event.', meaning: 'a company that makes phones and computers', related: ['released', 'phone', 'event'] },
  ],
};

function WordSenseDetective() {
  const [word, setWord] = useState<keyof typeof SENSES>('bank');
  const [senseIndex, setSenseIndex] = useState(0);
  const [sentence, setSentence] = useState(SENSES.bank[0].sentence);
  const senses = SENSES[word];
  const selected = senses[senseIndex];
  const tokens = sentence.split(/\s+/);
  const clueWords = selected.related;
  const pickWord = (next: keyof typeof SENSES) => { setWord(next); setSenseIndex(0); setSentence(SENSES[next][0].sentence); };
  const pickSense = (index: number) => { setSenseIndex(index); setSentence(senses[index].sentence); };
  return <div className="nlp-lab-grid">
    <SimCard title="Give a word two possible meanings">
      <ChoiceGroup label="Ambiguous word" options={['bank', 'bat', 'apple'] as const} value={word} onChange={pickWord} />
      <div className="nlp-sense-options">{senses.map((sense, index) => <button key={sense.clue} className={index === senseIndex ? 'selected' : ''} onClick={() => pickSense(index)}>{sense.clue}</button>)}</div>
      <SentenceSandbox value={sentence} onChange={setSentence} label="Change the context sentence" />
      <div className="nlp-context-sentence" aria-label="Context clue words">
        {tokens.map((token, index) => <span className={clueWords.some(clue => token.toLowerCase().includes(clue)) || token.toLowerCase().startsWith(word) ? 'clue-highlight' : ''} key={`${token}-${index}`}>{token}</span>)}
      </div>
    </SimCard>
    <SimCard title="Detect the intended sense">
      <div className="nlp-wsd-beams">
        <svg viewBox="0 0 360 112" role="img" aria-label="Context clues point toward the selected word sense">
          {[0, 1, 2].map((index) => <motion.line key={index} x1={42 + index * 138} y1="20" x2="180" y2="84"
            stroke={selected.related[index] ? '#D97706' : '#E5E2DC'} strokeWidth={selected.related[index] ? 2 : 1}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1, opacity: selected.related[index] ? .9 : .3 }} />)}
          {[0, 1, 2].map((index) => <circle key={index} cx={42 + index * 138} cy="20" r="13" fill="#EFF4FC" stroke="#9CB5E1" />)}
          <circle cx="180" cy="84" r="18" fill="#FFF2DE" stroke="#D97706" />
          <text x="180" y="88" textAnchor="middle" fill="#18181B" fontSize="10">{word}</text>
        </svg>
        <div className="nlp-context-clues">{selected.related.map(clue => <span key={clue}>{clue}</span>)}</div>
      </div>
      <div className="nlp-sense-answer"><Sparkles size={16} /><div><span>CONTEXT SUGGESTS</span><strong>{selected.meaning}</strong></div></div>
      <div className="nlp-callout"><GitBranch size={15} /><p>Word sense disambiguation (WSD) uses nearby clues to decide which meaning fits this sentence.</p></div>
    </SimCard>
  </div>;
}

export default function Unit3SyntaxSemantics() {
  return <UnitWorkspace number="03" title="Syntax & meaning"
    summary="Trace how a sentence is structured and let its neighboring words resolve ambiguity."
    concepts={[
      { title: 'Build a parse tree', description: 'A parser groups words into phrases or links them with arrows to show who did what.', content: <ParseBuilder /> },
      { title: 'Word-sense detective', description: 'Nearby words help a model choose which meaning of an ambiguous word fits best.', content: <WordSenseDetective /> },
    ]} />;
}
