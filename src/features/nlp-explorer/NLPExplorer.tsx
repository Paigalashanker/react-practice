import ExplorerShell, { type ExplorerUnit } from '../explorers-hub/ExplorerShell';
import Unit1NLPBasics from './Unit1NLPBasics';
import Unit2EmbeddingsLM from './Unit2EmbeddingsLM';
import Unit3SyntaxSemantics from './Unit3SyntaxSemantics';
import Unit4Transformers from './Unit4Transformers';
import Unit5ApplicationsEthics from './Unit5ApplicationsEthics';
import './nlp-explorer.css';

const units: ExplorerUnit[] = [
  { title: 'Text, Morphology & Tagging', content: <Unit1NLPBasics /> },
  { title: 'Words, Vectors & Language Models', content: <Unit2EmbeddingsLM /> },
  { title: 'Syntax & Meaning', content: <Unit3SyntaxSemantics /> },
  { title: 'Deep Learning & Transformers', content: <Unit4Transformers /> },
  { title: 'Translation, Prompting & Ethics', content: <Unit5ApplicationsEthics /> },
];

export default function NLPExplorer() {
  return <div className="nlp-explorer-page">
    <ExplorerShell subject="Natural Language Processing" route="/nlp-explorer" units={units} />
    <div className="nlp-course-code">JNTUA R23 · NATURAL LANGUAGE PROCESSING · 23A33501 / 23A31501</div>
  </div>;
}
