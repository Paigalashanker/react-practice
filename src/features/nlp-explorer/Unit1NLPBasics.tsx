import { useMemo, useState } from 'react';
import { Activity, BookOpen, ScanText, Tags } from 'lucide-react';
import { ActionButton, PacketLog, SimCard, Toggle, UnitWorkspace } from '../cloud-explorer/components';
import { Meter, SAMPLE_SENTENCES, SentenceSandbox, StageFlow, TokenChips } from './NLPCommon';

const STOPWORDS = new Set(['a', 'an', 'the', 'in', 'on', 'at', 'before', 'after', 'is', 'are', 'was', 'were', 'and', 'or', 'her', 'his', 'it']);
const LEMMAS: Record<string, string> = { studies: 'study', running: 'run', better: 'good', wolves: 'wolf', ordered: 'order', built: 'build', reading: 'read' };

function splitBpe(word: string) {
  const clean = word.replace(/[^a-z]/gi, '');
  if (clean.toLowerCase() === 'unbelievable') return ['un', 'believ', 'able'];
  if (clean.toLowerCase() === 'students') return ['student', 's'];
  return [word];
}

function TextPipeline() {
  const [sentence, setSentence] = useState(SAMPLE_SENTENCES[0]);
  const [lowercase, setLowercase] = useState(true);
  const [stripPunctuation, setStripPunctuation] = useState(true);
  const [subwords, setSubwords] = useState(false);
  const [removeStops, setRemoveStops] = useState(false);
  const cleaned = useMemo(() => {
    let text = lowercase ? sentence.toLowerCase() : sentence;
    if (stripPunctuation) text = text.replace(/[.,!?;:]/g, '');
    let tokens = text.trim().split(/\s+/).filter(Boolean);
    if (subwords) tokens = tokens.flatMap(splitBpe);
    if (removeStops) tokens = tokens.filter(token => !STOPWORDS.has(token.toLowerCase()));
    return tokens;
  }, [lowercase, removeStops, sentence, stripPunctuation, subwords]);
  return <div className="nlp-lab-grid">
    <SimCard title="Shape a sentence into tokens">
      <SentenceSandbox value={sentence} onChange={setSentence} />
      <div className="nlp-toggle-list">
        <Toggle label="Lowercase" detail="Normalize uppercase and lowercase forms" checked={lowercase} onChange={setLowercase} />
        <Toggle label="Strip punctuation" detail="Remove commas, periods, and marks" checked={stripPunctuation} onChange={setStripPunctuation} />
        <Toggle label="Subword pieces (BPE)" detail='Try "unbelievable" to see smaller pieces' checked={subwords} onChange={setSubwords} />
        <Toggle label="Filter stopwords" detail='Remove common words such as "the" and "in"' checked={removeStops} onChange={setRemoveStops} />
      </div>
    </SimCard>
    <SimCard title="Live text pipeline">
      <StageFlow stages={['Sentence', 'Clean', subwords ? 'BPE pieces' : 'Words', removeStops ? 'Filtered' : 'Tokens']} active={3} />
      <div className="nlp-output-label"><ScanText size={14} /> {cleaned.length} tokens · tap a sample to edit</div>
      <TokenChips tokens={cleaned} />
      <div className="nlp-example-line">Example: <button onClick={() => { setSentence('The result was unbelievable!'); setSubwords(true); }}>unbelievable → un · believ · able</button></div>
      <PacketLog entries={['raw text received', `${lowercase ? 'case normalized' : 'original case kept'} · ${stripPunctuation ? 'punctuation stripped' : 'punctuation preserved'}`, `${subwords ? 'subwords merged/split' : 'word tokens created'}`, `${removeStops ? 'stopwords filtered' : 'all words retained'}`]} />
    </SimCard>
  </div>;
}

function StemAndLemma() {
  const [word, setWord] = useState('studies');
  const examples = ['studies', 'running', 'better', 'wolves'];
  const lower = word.toLowerCase();
  const stem = lower === 'studies' ? 'studi' : lower === 'wolves' ? 'wolv' : lower.replace(/(ing|ed|es|s)$/i, '') || lower;
  const lemma = LEMMAS[lower] ?? lower;
  return <div className="nlp-lab-grid">
    <SimCard title="Choose a word to investigate">
      <div className="nlp-word-presets">{examples.map(example => <button key={example} className={word === example ? 'selected' : ''} onClick={() => setWord(example)}>{example}</button>)}</div>
      <label className="nlp-field-label" htmlFor="nlp-word-input">Or type a word</label>
      <input id="nlp-word-input" className="nlp-text-input" value={word} onChange={event => setWord(event.target.value)} />
      <div className="nlp-transform-compare">
        <div><span className="nlp-mini-label">PORTER STEMMER</span><strong>{stem}</strong><small>Chops a familiar ending; may not be a real word.</small></div>
        <div><span className="nlp-mini-label">LEMMATIZER</span><strong>{lemma}</strong><small>Looks up the correct dictionary form using meaning.</small></div>
      </div>
      <ActionButton onClick={() => setWord('running')}>Compare another word</ActionButton>
    </SimCard>
    <SimCard title="Why the outputs differ">
      <StageFlow stages={['Input form', 'Find word shape', 'Reduce ending', 'Dictionary root']} active={3} tone="amber" />
      <div className="nlp-compare-arrows"><span>{word || 'word'}</span><b>→</b><span>{stem || '—'}</span><b>vs</b><span>{lemma || '—'}</span></div>
      <div className="nlp-callout"><BookOpen size={16} /><p>Stemming is a quick trim. Lemmatization uses vocabulary and grammar, so <b>better</b> becomes <b>good</b>, not <b>bett</b>.</p></div>
      <PacketLog entries={['word form identified', `stem rule gives "${stem}"`, `dictionary lemma gives "${lemma}"`]} />
    </SimCard>
  </div>;
}

function tagWord(word: string, index: number, words: string[]) {
  const lower = word.toLowerCase().replace(/[.,!?]/g, '');
  if (['in', 'before', 'after', 'at', 'on', 'to', 'with', 'about'].includes(lower)) return 'PREP';
  if (['is', 'are', 'was', 'were', 'ordered', 'built', 'reading', 'love', 'cross', 'did', 'didn', 'generate'].includes(lower)) return 'VERB';
  if (['fascinating', 'masala', 'tired', 'wide', 'happy'].includes(lower)) return 'ADJ';
  if (index === 0 || ['ananya', 'ravi', 'students', 'book', 'dosa', 'exam', 'model', 'street'].includes(lower)) return 'NOUN';
  if (words.indexOf(word) > 0) return 'NOUN';
  return 'OTHER';
}

function TaggingLab() {
  const [sentence, setSentence] = useState(SAMPLE_SENTENCES[0]);
  const [selected, setSelected] = useState('Ananya');
  const [showEntities, setShowEntities] = useState(true);
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  const selectedIndex = words.findIndex(word => word === selected);
  const tag = tagWord(selected, Math.max(0, selectedIndex), words);
  const entity = ['Ananya', 'Ravi'].includes(selected.replace(/[.,!?]/g, '')) ? 'PERSON' :
    ['Vijayawada', 'India', 'Delhi'].includes(selected.replace(/[.,!?]/g, '')) ? 'LOCATION' :
      ['JNTUA'].includes(selected.replace(/[.,!?]/g, '')) ? 'ORG' :
        ['yesterday', 'today', 'Monday'].includes(selected.replace(/[.,!?]/g, '')) ? 'DATE' : '';
  return <div className="nlp-lab-grid">
    <SimCard title="Click a word to ask what it is doing">
      <SentenceSandbox value={sentence} onChange={value => { setSentence(value); setSelected(value.trim().split(/\s+/)[0] ?? ''); }} />
      <Toggle label="Show named entities" detail="People, places, organizations, and dates" checked={showEntities} onChange={setShowEntities} />
      <div className="nlp-tag-sentence">
        {words.map((word, index) => {
          const currentEntity = entityForWord(word);
          return <button key={`${word}-${index}`} className={`${selected === word ? 'word-active' : ''} ${showEntities && currentEntity ? 'word-entity' : ''}`}
            onClick={() => setSelected(word)}>
            {word}{showEntities && currentEntity && <small>{currentEntity}</small>}
          </button>;
        })}
      </div>
    </SimCard>
    <SimCard title="Word inspector">
      <div className="nlp-inspector-word"><span>SELECTED WORD</span><strong>{selected || 'Choose a word'}</strong></div>
      <div className="nlp-tag-result"><span>Grammar role</span><strong>{tag}</strong><small>{tagMeanings[tag] ?? 'A word that does not match these simple examples.'}</small></div>
      <div className={`nlp-entity-result ${entity ? 'has-entity' : ''}`}><Tags size={16} /><span><strong>{showEntities && entity ? entity : 'No named entity'}</strong><small>{showEntities && entity ? 'A name, place, organization, or date in this sentence.' : 'Turn on the entity layer or select a named item.'}</small></span></div>
      <Meter label="Tag confidence" value={tag === 'OTHER' ? 45 : 92} caption="A classroom-sized tagger uses simple clues, not full language understanding." />
      <div className="nlp-callout"><Activity size={15} /><p>Part-of-speech tags describe grammar; named-entity tags identify real-world names.</p></div>
    </SimCard>
  </div>;
}

const tagMeanings: Record<string, string> = { NOUN: 'Names a person, place, thing, or idea.', VERB: 'Shows an action or a state of being.', ADJ: 'Adds a describing detail to a noun.', PREP: 'Connects a noun to another part of the sentence.' };

function entityForWord(word: string) {
  const plain = word.replace(/[.,!?]/g, '');
  if (['Ananya', 'Ravi'].includes(plain)) return 'PERSON';
  if (['Vijayawada', 'India', 'Delhi'].includes(plain)) return 'LOCATION';
  if (plain === 'JNTUA') return 'ORG';
  if (['yesterday', 'today', 'Monday'].includes(plain)) return 'DATE';
  return '';
}

export default function Unit1NLPBasics() {
  return <UnitWorkspace number="01" title="Text, morphology & tagging"
    summary="Start with a sentence, then reveal how software splits it, reduces word forms, and labels meaning."
    concepts={[
      { title: 'Clean & tokenize text', description: 'A tokenizer turns a sentence into small pieces a computer can count and process.', content: <TextPipeline /> },
      { title: 'Stemming vs. lemmatization', description: 'Both group related word forms, but only a lemmatizer looks for the true dictionary word.', content: <StemAndLemma /> },
      { title: 'POS tagging & named entities', description: 'Language tags reveal each word’s grammar job and highlight names such as people or places.', content: <TaggingLab /> },
    ]} />;
}
