import ExplorerShell, { type ExplorerUnit } from '../explorers-hub/ExplorerShell';
import Unit1CloudBasics from './Unit1CloudBasics';
import Unit2StorageData from './Unit2StorageData';
import Unit3CloudAI from './Unit3CloudAI';
import Unit4AutoScaling from './Unit4AutoScaling';
import Unit5SecurityIAM from './Unit5SecurityIAM';

const units: ExplorerUnit[] = [
  { title: 'Cloud Computing & AI Integration', content: <Unit1CloudBasics /> },
  { title: 'Storage, Computing & Data Processing', content: <Unit2StorageData /> },
  { title: 'AI/ML Services & Tools', content: <Unit3CloudAI /> },
  { title: 'Cloud-Native AI Deployment & Scaling', content: <Unit4AutoScaling /> },
  { title: 'Cloud Security, Governance & Ethics', content: <Unit5SecurityIAM /> },
];

export default function CloudExplorer() {
  return <ExplorerShell subject="Cloud Computing for AI" route="/cloud-explorer" units={units} />;
}
