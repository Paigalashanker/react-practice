import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle2, WandSparkles } from 'lucide-react';
import { ActionButton, ChoiceGroup, PacketLog, SimCard, Toggle, UnitWorkspace } from '../cloud-explorer/components';
import { FormulaDrawer, Meter, SAMPLE_SENTENCES, SentenceSandbox, StageFlow } from './NLPCommon';

type Language = 'Telugu' | 'Hindi';

const TRANSLATIONS: Record<Language, string[][]> = {
  Telugu: [
    ['విద్యార్థులు', 'కొత్త', 'పదాలు', 'నేర్చుకుంటారు'],
    ['విద్యార్థులు', 'భాష', 'నమూనాను', 'అన్వేషిస్తారు'],
    ['వారు', 'రోజూ', 'చదువుతారు', 'మరియు', 'నేర్చుకుంటారు'],
  ],
  Hindi: [
    ['विद्यार्थी', 'नए', 'शब्द', 'सीखते', 'हैं'],
    ['विद्यार्थी', 'भाषा', 'मॉडल', 'खोजते', 'हैं'],
    ['वे', 'हर', 'दिन', 'पढ़ते', 'और', 'सीखते', 'हैं'],
  ],
};

function TranslationBeamSearch() {
  const [sentence, setSentence] = useState('Students learn new words every day.');
  const [language, setLanguage] = useState<Language>('Telugu');
  const [beamWidth, setBeamWidth] = useState<'Greedy k=1' | 'Beam k=3'>('Beam k=3');
  const [step, setStep] = useState(0);
  const candidates = TRANSLATIONS[language].slice(0, beamWidth === 'Greedy k=1' ? 1 : 3);
  const advance = () => setStep(value => value >= 3 ? 0 : value + 1);
  return <div className="nlp-lab-grid">
    <SimCard title="Choose the destination and search strategy">
      <SentenceSandbox value={sentence} onChange={value => { setSentence(value); setStep(0); }} label="English sentence to translate" />
      <div className="nlp-select-row">
        <ChoiceGroup label="Translation language" options={['Telugu', 'Hindi'] as const} value={language} onChange={value => { setLanguage(value); setStep(0); }} />
        <ChoiceGroup label="Search width" options={['Greedy k=1', 'Beam k=3'] as const} value={beamWidth} onChange={value => { setBeamWidth(value); setStep(0); }} />
      </div>
      <StageFlow stages={['Encode words', 'Build context', 'Choose next word', 'Finish translation']} active={Math.min(step, 3)} tone="amber" />
      <div className="nlp-sim-actions">
        <ActionButton onClick={advance}>{step === 3 ? 'Try another sentence' : 'Next translation step'}</ActionButton>
        <span className="nlp-step-count">STEP {step + 1} / 4</span>
      </div>
      <FormulaDrawer title="Peek under the hood · beam search">
        <code>Beam search keeps the k best partial translations; greedy decoding keeps only the best next word.</code>
      </FormulaDrawer>
    </SimCard>
    <SimCard title="Watch candidate paths branch">
      <div className="nlp-translation-path">
        <div className="nlp-translation-source"><span>INPUT TOKENS</span><strong>{sentence.trim().split(/\s+/).slice(0, 4).join(' ') || 'Type a sentence'}</strong></div>
        <ArrowRight size={17} />
        <div className="nlp-translation-context"><span>CONTEXT</span><strong>{step > 0 ? 'meaning carried forward' : 'waiting for encoder'}</strong></div>
        <ArrowRight size={17} />
        <div className="nlp-translation-output"><span>{language.toUpperCase()} OUTPUT</span><strong>{step > 1 ? candidates[0]?.slice(0, Math.max(1, step - 1)).join(' ') : 'next token…'}</strong></div>
      </div>
      <div className="nlp-beam-list">
        {candidates.map((candidate, index) => <motion.div key={`${language}-${candidate.join('-')}`} className={`nlp-beam-candidate ${index === 0 ? 'best-beam' : ''}`}
          initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
          <span>PATH {index + 1}</span><strong>{candidate.slice(0, Math.max(1, step)).join(' · ') || '…'}</strong>
          <Meter label="Sequence score" value={Math.max(28, 91 - index * 19 - Math.max(0, 2 - step) * 3)} caption={index === 0 ? 'best current path' : 'kept as an alternative'} />
        </motion.div>)}
      </div>
      <PacketLog entries={['source words split into tokens', step > 0 ? 'encoder builds sentence context' : 'context vector ready when you step', `decoder keeps ${beamWidth === 'Greedy k=1' ? 'one' : 'three'} candidate path${beamWidth === 'Greedy k=1' ? '' : 's'}`, step >= 3 ? 'highest-scoring translation selected' : 'candidate scores updated']} />
    </SimCard>
  </div>;
}

function PromptAndGuardrails() {
  const [text, setText] = useState(SAMPLE_SENTENCES[0]);
  const [promptMode, setPromptMode] = useState<'Zero-shot' | 'Few-shot'>('Zero-shot');
  const [guardrails, setGuardrails] = useState(true);
  const [inspector, setInspector] = useState(false);
  const isRisky = /always|never|everyone|must be/i.test(text);
  const inputWords = text.trim().split(/\s+/).filter(Boolean);
  const preview = inputWords.slice(0, promptMode === 'Few-shot' ? 12 : 8).join(' ') || 'Add text to preview a structured result.';
  const detectedNames = text.match(/\b(?:Ananya|Ravi|Vijayawada|JNTUA|Delhi)\b/g)?.join(' · ') || 'No sample name detected';
  const output = promptMode === 'Few-shot'
    ? { topic: `Summary preview: ${preview}`, entities: detectedNames, confidence: 96 }
    : { topic: `Input preview: ${preview}`, entities: 'Possible names not yet structured', confidence: 68 };
  const flagged = guardrails && (isRisky || text.trim().length === 0 || text.length < 18);
  return <div className="nlp-lab-grid">
    <SimCard title="Give a model a task and some context">
      <SentenceSandbox value={text} onChange={setText} label="Text to summarize · try a sentence with a name or claim" />
      <ChoiceGroup label="Prompt style" options={['Zero-shot', 'Few-shot'] as const} value={promptMode} onChange={setPromptMode} />
      <div className="nlp-prompt-cards">
        <div className={promptMode === 'Zero-shot' ? 'prompt-selected' : ''}><span>ZERO-SHOT</span><p>Summarize this text.</p><small>No examples are shown.</small></div>
        <div className={promptMode === 'Few-shot' ? 'prompt-selected' : ''}><span>FEW-SHOT</span><p>Example: “She ran.” → {`{action: run}`}</p><small>Examples show the output shape.</small></div>
      </div>
      <div className="nlp-sim-actions">
        <Toggle label="Bias & hallucination guardrails" detail="Check claims and flag risky wording" checked={guardrails} onChange={setGuardrails} />
        <Toggle label="Inspect safety checks" checked={inspector} onChange={setInspector} />
      </div>
    </SimCard>
    <SimCard title="Structured summary & safety check">
      <div className="nlp-json-output"><div><span>topic</span><strong>{output.topic}</strong></div><div><span>entities</span><strong>{output.entities}</strong></div>
        <code>{`{ "style": "${promptMode.toLowerCase()}", "confidence": ${output.confidence} }`}</code></div>
      <div className="nlp-output-quality"><span>{promptMode} structure fit</span><strong className="tabular">{output.confidence}%</strong><Meter label="Output consistency" value={output.confidence} caption={promptMode === 'Few-shot' ? 'Examples clarify the format the model should follow.' : 'Add an example to make the output more predictable.'} /></div>
      {inspector && <div className={`nlp-safety-check ${flagged ? 'safety-flagged' : 'safety-clear'}`}>
        {flagged ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
        <span><strong>{flagged ? 'Review this output' : 'No obvious risk found'}</strong>
          <small>{flagged ? 'A broad claim or very short input could invite a biased or unsupported completion.' : 'A guardrail checks whether the answer stays grounded in the supplied text.'}</small></span>
      </div>}
      <div className="nlp-callout"><WandSparkles size={15} /><p>Prompt examples can clarify format. Safety checks still need human review; a fluent answer is not proof that it is true or fair.</p></div>
      <PacketLog entries={['input text prepared', `${promptMode.toLowerCase()} instructions sent`, `summary confidence ${output.confidence}%`, guardrails ? (flagged ? 'guardrail flags output for review' : 'guardrail check passed') : 'guardrails disabled']} />
    </SimCard>
  </div>;
}

export default function Unit5ApplicationsEthics() {
  return <UnitWorkspace number="05" title="Translation, prompting & ethics"
    summary="Follow translations as they are generated, then inspect how prompts and guardrails shape model outputs."
    concepts={[
      { title: 'Translation & beam search', description: 'A translation model encodes a sentence, then searches for a strong sequence in another language.', content: <TranslationBeamSearch /> },
      { title: 'Summaries & safety guardrails', description: 'Examples can guide output structure, while guardrails help flag bias and unsupported claims.', content: <PromptAndGuardrails /> },
    ]} />;
}
