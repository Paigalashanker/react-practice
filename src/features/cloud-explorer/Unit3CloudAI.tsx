import { useState } from 'react';
import { AudioLines, Braces, Camera, Check, Cloud, Database, FileCode2, Gauge, Image, Sparkles, Trophy } from 'lucide-react';
import { ActionButton, ChoiceGroup, DiagramNode, Metric, PacketLog, PacketPath, SimCard, StatusLine, UnitWorkspace } from './components';

const platforms: Record<string, { service: string; stages: string[] }> = {
  AWS: { service: 'Amazon SageMaker', stages: ['Dataset Bucket', 'Feature Engineering', 'Distributed GPU Cluster', 'Model Registry'] },
  Azure: { service: 'Azure Machine Learning', stages: ['Blob Dataset', 'Data Prep', 'Azure GPU Compute', 'Model Registry'] },
  GCP: { service: 'Google Vertex AI', stages: ['Cloud Storage', 'Feature Store', 'Vertex Training Cluster', 'Model Registry'] },
};

function PretrainedApi() {
  const [kind, setKind] = useState('Image');
  const [provider, setProvider] = useState('AWS');
  const [sent, setSent] = useState(false);
  const endpoint: Record<string, Record<string, string>> = {
    AWS: { Image: 'Rekognition', Audio: 'Transcribe', Text: 'Comprehend' },
    Azure: { Image: 'AI Vision', Audio: 'Speech', Text: 'AI Language' },
    GCP: { Image: 'Cloud Vision', Audio: 'Speech-to-Text', Text: 'Natural Language AI' },
  };
  const choose = (value: string) => { setProvider(value); setSent(false); };
  return <div className="sim-grid">
    <SimCard title="Compose an AI API request">
      <ChoiceGroup value={kind} options={['Image', 'Audio', 'Text']} onChange={value => { setKind(value); setSent(false); }} label="Input modality" />
      <div className="payload-picker">{[
        ['Image', <Camera size={19} />, 'product.jpg · 2.4 MB'],
        ['Audio', <AudioLines size={19} />, 'support-call.wav · 18 sec'],
        ['Text', <FileCode2 size={19} />, 'review.txt · 186 chars'],
      ].map(([label, icon, filename]) => <button key={String(label)} className={`payload-item ${kind === label ? 'payload-selected' : ''}`} onClick={() => { setKind(String(label)); setSent(false); }}>
        {icon}<span><strong>{label}</strong><small>{filename}</small></span><span className="payload-check">{kind === label && <Check size={13} />}</span>
      </button>)}</div>
      <div className="provider-inline"><span>Cloud endpoint</span><ChoiceGroup value={provider} options={['AWS', 'Azure', 'GCP']} onChange={choose} label="Cloud provider" /></div>
      <div className="api-payload"><div><span className="json-method">POST</span><code>/{endpoint[provider][kind].toLowerCase().replaceAll(' ', '-')} /analyze</code></div>
        <pre>{`{\n  "input": "${kind.toLowerCase()}_payload",\n  "features": ["labels", "confidence"],\n  "region": "auto"\n}`}</pre></div>
      <ActionButton onClick={() => setSent(value => !value)}>{sent ? 'Send another request' : 'Send to AI endpoint'}</ActionButton>
    </SimCard>
    <SimCard title="Request → inference → response">
      <PacketPath stops={['Client', endpoint[provider][kind], 'AI endpoint', 'JSON response']} running={sent} tone="cyan" />
      <div className="api-response">
        <div className="response-top"><Braces size={15} /><strong>{sent ? '200 · application/json' : 'Response preview'}</strong><span>{sent ? 'LIVE' : 'WAITING'}</span></div>
        <pre>{sent ? `{\n  "service": "${endpoint[provider][kind]}",\n  "result": "${kind === 'Image' ? 'product detected' : kind === 'Audio' ? 'transcript ready' : 'sentiment: positive'}",\n  "confidence": 0.96,\n  "request_id": "cv-7a41"\n}` : '{\n  "result": "Awaiting request",\n  "confidence": null\n}'}</pre>
      </div>
      <PacketLog entries={sent ? [`${kind} packet · ${provider} endpoint`, `${endpoint[provider][kind]} · inference complete`, 'JSON response · confidence 0.96'] : ['Request payload is ready', 'Choose Send to inspect the response']} />
    </SimCard>
  </div>;
}

function ManagedTraining() {
  const [provider, setProvider] = useState('AWS');
  const [step, setStep] = useState(-1);
  const flow = platforms[provider];
  const run = () => setStep(value => value >= flow.stages.length - 1 ? -1 : value + 1);
  return <div className="sim-grid">
    <SimCard title={`Managed lifecycle · ${flow.service}`}>
      <div className="platform-cards">{Object.keys(platforms).map(name =>
        <button key={name} onClick={() => { setProvider(name); setStep(-1); }} className={`platform-card ${provider === name ? 'platform-active' : ''}`}>
          <span className={`provider-mark mark-${name.toLowerCase()}`}>{name === 'AWS' ? 'a' : name === 'Azure' ? 'A' : 'G'}</span><strong>{name}</strong><small>{platforms[name].service}</small>
        </button>)}</div>
      <PacketPath stops={flow.stages} running={step >= 0} tone="violet" />
      <div className="training-stages">{flow.stages.map((stage, index) =>
        <div className={`training-stage ${index <= step ? 'training-done' : ''} ${index === step ? 'training-now' : ''}`} key={stage}>
          <span>{index < step ? <Check size={14} /> : index + 1}</span><strong>{stage}</strong>
          <small>{['Versioned data, ready to train', 'Transform and featurize inputs', 'Scale workers for model training', 'Track and deploy model versions'][index]}</small>
        </div>)}</div>
      <ActionButton onClick={run}>{step >= flow.stages.length - 1 ? 'Reset lifecycle' : step < 0 ? 'Start training lifecycle' : 'Advance to next stage'}</ActionButton>
    </SimCard>
    <SimCard title="Pipeline trace">
      <Metric label="Active stage" value={step < 0 ? 'Ready' : `${step + 1} / 4`} trend={flow.service} good={step >= 0} />
      <PacketLog entries={step < 0 ? ['Dataset Bucket · waiting', 'Feature Engineering · waiting', 'Distributed GPU Training Cluster · waiting', 'Model Registry · waiting'] :
        flow.stages.slice(0, step + 1).map((stage, index) => `${stage} · ${index === step ? 'in progress' : 'complete'}`)} />
      <div className="note-card"><Cloud size={16} /><p>A managed pipeline connects dataset versioning, feature transforms, distributed training and a model registry. The provider handles orchestration and infrastructure while the ML team specifies the workflow.</p></div>
    </SimCard>
  </div>;
}

function AutoML() {
  const [data, setData] = useState('Tabular');
  const [running, setRunning] = useState(false);
  const [round, setRound] = useState(0);
  const run = () => { setRunning(value => !value); setRound(value => value + 1); };
  const ranking = data === 'Tabular'
    ? [['Gradient Boosting', '94.2%'], ['Random Forest', '91.8%'], ['Linear Model', '84.6%']]
    : [['Vision Transformer', '96.1%'], ['EfficientNet', '93.7%'], ['ResNet', '90.4%']];
  return <div className="sim-grid">
    <SimCard title="Zero-code model discovery">
      <ChoiceGroup value={data} options={['Tabular', 'Image']} onChange={value => { setData(value); setRunning(false); setRound(0); }} label="Training data type" />
      <div className="automl-pipeline">
        <DiagramNode icon={data === 'Image' ? <Image size={17} /> : <Database size={17} />} title={`Raw ${data.toLowerCase()} data`} subtitle={data === 'Image' ? 'Labeled images' : 'CSV · target column selected'} active />
        <div className={`parallel-search ${running ? 'search-active' : ''}`}><span>PARALLEL HYPERPARAMETER SEARCH</span><div>{['Trial A', 'Trial B', 'Trial C', 'Trial D'].map((trial, index) => <div key={trial} style={{ transitionDelay: `${index * 100}ms` }}><Gauge size={13} />{trial}</div>)}</div></div>
        <div className="automl-model"><Trophy size={18} /><strong>{running ? ranking[0][0] : 'Best model'}</strong><small>{running ? `${ranking[0][1]} validation accuracy` : 'Awaiting evaluation'}</small></div>
      </div>
      <ActionButton onClick={run}>{running ? 'Pause model search' : round ? 'Run AutoML again' : 'Run zero-code AutoML'}</ActionButton>
      <StatusLine>{running ? 'Tuning multiple candidates in parallel…' : 'AutoML will select and rank models automatically.'}</StatusLine>
    </SimCard>
    <SimCard title="Accuracy leaderboard">
      <div className="leaderboard">{ranking.map(([model, accuracy], index) =>
        <div className={`leader-row ${running && index === 0 ? 'leader-best' : ''}`} key={model}>
          <span className="leader-rank">{index === 0 ? <Trophy size={14} /> : `0${index + 1}`}</span><div className="leader-model"><strong>{model}</strong><div><i style={{ width: running ? accuracy : `${[25, 16, 8][index]}%` }} /></div></div><b>{running ? accuracy : '—'}</b>
        </div>)}</div>
      <div className="automl-export"><div><Sparkles size={16} /><span><strong>Export best model</strong><small>{running ? `Model v${round}.1 · ready for registry` : 'Run evaluation to unlock export'}</small></span></div><button disabled={!running} onClick={() => setRunning(false)}>Export</button></div>
      <PacketLog entries={running ? ['data · automatic validation split', 'search · 24 hyperparameter combinations', 'evaluation · leaderboard ranked', `registry · ${ranking[0][0]} selected`] : ['Pipeline stages are configured', 'No model has been evaluated yet']} />
    </SimCard>
  </div>;
}

export default function Unit3CloudAI() {
  return <UnitWorkspace number="03" title="AI/ML Services & Tools on Cloud Platforms"
    summary="Compare managed AI APIs, model-training pipelines, and automatic model selection across cloud providers."
    concepts={[
      { title: 'Pre-trained AI services & APIs', description: 'Send an image, audio, or text payload to a provider endpoint and inspect the live request and JSON response.', content: <PretrainedApi /> },
      { title: 'Managed model training pipelines', description: 'Step through managed dataset, feature engineering, distributed GPU training, and model registry stages.', content: <ManagedTraining /> },
      { title: 'AutoML workflow simulator', description: 'Feed tabular or image data into a zero-code search, compare parallel trials, and export the best-ranked model.', content: <AutoML /> },
    ]} />;
}
