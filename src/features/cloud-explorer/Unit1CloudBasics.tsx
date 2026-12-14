import { useState } from 'react';
import { Activity, BrainCircuit, Boxes, Cloud, Cpu, Database, Network, Server, Shield, Sparkles, Wifi } from 'lucide-react';
import { ActionButton, ChoiceGroup, DiagramNode, Metric, PacketLog, PacketPath, RangeControl, SimCard, StatusLine, Toggle, UnitWorkspace } from './components';

const characteristics = [
  ['On-demand self-service', 'Provision resources without a human ticket.'],
  ['Broad network access', 'Reach services over standard network clients.'],
  ['Resource pooling', 'Share a multi-tenant pool of compute resources.'],
  ['Rapid elasticity', 'Scale capacity up or down as demand changes.'],
  ['Measured service', 'Meter usage so capacity maps to consumption.'],
] as const;
const layers = ['Applications', 'Data', 'Runtime', 'Middleware', 'Operating system', 'Virtualization', 'Servers', 'Storage', 'Networking'];
const userManagedLayers: Record<string, number[]> = {
  IaaS: [0, 1, 2, 3, 4],
  PaaS: [0, 1],
  SaaS: [1],
};

function ServiceModels() {
  const [model, setModel] = useState('PaaS');
  const [enabled, setEnabled] = useState<boolean[]>([true, true, true, false, false]);
  const activeCount = enabled.filter(Boolean).length;
  return <div className="sim-grid">
    <SimCard title="Responsibility stack">
      <ChoiceGroup value={model} options={['IaaS', 'PaaS', 'SaaS']} onChange={setModel} label="Service model" />
      <div className="stack-visual">{layers.map((layer, index) => {
        const userManaged = userManagedLayers[model].includes(index);
        return <button key={layer} className={`stack-layer ${userManaged ? 'managed-user' : 'managed-provider'}`}
          onClick={() => setModel(index < 3 ? 'SaaS' : index < 6 ? 'PaaS' : 'IaaS')}>
          <span>{layer}</span><small>{userManaged ? 'YOU MANAGE' : 'PROVIDER MANAGES'}</small>
        </button>;
      })}</div>
      <div className="stack-legend"><span><i className="legend-user" /> User managed</span><span><i className="legend-provider" /> Provider managed</span></div>
    </SimCard>
    <SimCard title={`NIST cloud characteristics · ${activeCount}/5 enabled`}>
      <div className="toggle-list">{characteristics.map(([name, description], index) =>
        <Toggle key={name} label={name} detail={description} checked={enabled[index]}
          onChange={value => setEnabled(current => current.map((item, i) => i === index ? value : item))} />)}</div>
      <div className="allocation-visual">
        <div className="allocation-head"><span>Shared resource pool</span><strong>{activeCount * 20}% allocated</strong></div>
        <div className="allocation-track"><AllocationFill percent={activeCount * 20} /></div>
        <div className="allocation-pools">{Array.from({ length: 5 }, (_, i) =>
          <span className={i < activeCount ? 'pool-active' : ''} key={i}><Server size={13} /></span>)}</div>
        <p>Self-service + elasticity let users claim capacity from a pooled provider fleet.</p>
      </div>
    </SimCard>
  </div>;
}

function AllocationFill({ percent }: { percent: number }) {
  return <span className="allocation-fill" style={{ width: `${percent}%` }} />;
}

function DeploymentModels() {
  const [model, setModel] = useState('Hybrid');
  const [sensitive, setSensitive] = useState(true);
  const [sent, setSent] = useState(false);
  const nodes: Record<string, string[]> = {
    Public: ['Client', 'Public region', 'Managed services'],
    Private: ['Client', 'On-prem firewall', 'Private cloud'],
    Hybrid: ['Client', 'Policy router', sensitive ? 'Private cloud' : 'Public region'],
    Community: ['Client', 'Shared gateway', 'Community nodes'],
  };
  const onSend = () => setSent(value => !value);
  return <div className="sim-grid">
    <SimCard title="Choose a deployment topology">
      <ChoiceGroup value={model} options={['Public', 'Private', 'Hybrid', 'Community']} onChange={value => { setModel(value); setSent(false); }} label="Deployment model" />
      <Toggle label="Sensitive workload" detail="Controls where the router sends private data" checked={sensitive} onChange={setSensitive} />
      <PacketPath stops={nodes[model]} running={sent} tone={sensitive ? 'cyan' : 'violet'} />
      <div className="diagram-row">{nodes[model].map((node, i) =>
        <DiagramNode key={node} icon={i === 0 ? <Network size={16} /> : i === nodes[model].length - 1 ? <Cloud size={16} /> : <Shield size={16} />}
          title={node} subtitle={i === 0 ? 'Workload source' : `Hop ${i}`} active={sent} />)}</div>
      <div className="sim-actions"><ActionButton onClick={onSend}>{sent ? 'Send another workload' : 'Send workload'}</ActionButton>
        <StatusLine good={sent}>{sent ? `${sensitive ? 'Sensitive' : 'Public'} data routed via ${model} policy.` : 'Router waiting for a workload.'}</StatusLine></div>
    </SimCard>
    <SimCard title="Route inspection">
      <PacketLog entries={sent ? [
        'POST /workload · payload sealed',
        `${model.toLowerCase()}-router · policy evaluated`,
        sensitive ? 'private-network · destination verified' : 'public-region · elastic capacity claimed',
        '200 OK · workload accepted',
      ] : ['Stand by for workload packet', 'Destination follows deployment policy']} />
      <div className="note-card"><Sparkles size={16} /><p><strong>{model} cloud</strong> {model === 'Hybrid' ? 'combines private control with public-cloud scale. Sensitive workloads stay private while less-sensitive work can burst outward.' : model === 'Community' ? 'shares cloud infrastructure between organizations with common security or compliance requirements.' : model === 'Private' ? 'keeps dedicated infrastructure under one organization’s control.' : 'offers provider-operated services over a shared network-accessible infrastructure.'}</p></div>
    </SimCard>
  </div>;
}

function Convergence() {
  const [dataset, setDataset] = useState(4);
  const [gpu, setGpu] = useState(6);
  const [running, setRunning] = useState(false);
  const latency = Math.round(18 + dataset * 8 / gpu);
  const bandwidth = Math.round(dataset * 1.7);
  return <div className="sim-grid">
    <SimCard title="Tune the AI workload">
      <RangeControl label="Dataset size" value={dataset} min={1} max={20} unit=" TB" onChange={setDataset} leftHint="Small" rightHint="Large" />
      <RangeControl label="GPU capacity" value={gpu} min={1} max={16} unit=" GPU" onChange={setGpu} leftHint="Few GPUs" rightHint="GPU cluster" />
      <div className="resource-canvas">
        <div className="resource-source"><Database size={22} /><span>Dataset</span><strong>{dataset} TB</strong></div>
        <PacketPath stops={['Dataset', 'Network', 'GPU cluster']} running={running} tone="cyan" />
        <div className="gpu-grid">{Array.from({ length: 16 }, (_, index) =>
          <span className={index < gpu ? 'gpu-active' : ''} key={index}><Cpu size={13} /></span>)}</div>
        <div className="resource-caption"><span>{gpu} of 16 GPU slices provisioned</span><span>{running ? 'Training packets in flight' : 'Elastic capacity is ready'}</span></div>
      </div>
      <ActionButton onClick={() => setRunning(value => !value)}>{running ? 'Pause training flow' : 'Start cloud training'}</ActionButton>
    </SimCard>
    <SimCard title="Convergence trade-offs">
      <div className="metric-grid">
        <Metric label="Provision time" value={`${Math.ceil(dataset / gpu * 3)} min`} trend="Elastic GPU scale" good />
        <Metric label="Upfront hardware" value="$0" trend="Pay for usage" good />
        <Metric label="Network latency" value={latency} unit=" ms" trend={dataset > 10 ? 'Data gravity rising' : 'Within target'} good={dataset <= 10} />
        <Metric label="Egress estimate" value={bandwidth} unit=" TB" trend={dataset > 12 ? 'Bandwidth cost ↑' : 'Transfer manageable'} good={dataset <= 12} />
      </div>
      <div className="note-card"><Activity size={16} /><p>Cloud removes the upfront cost of dedicated accelerators and scales GPUs on demand. Large datasets still create <strong>data gravity</strong>: moving data takes time and network bandwidth can become a bottleneck.</p></div>
    </SimCard>
  </div>;
}

function UseCases() {
  const [task, setTask] = useState('NLP');
  const [provider, setProvider] = useState('AWS');
  const [running, setRunning] = useState(false);
  const stacks: Record<string, string[]> = {
    AWS: ['Client', task === 'NLP' ? 'Comprehend' : task === 'Computer Vision' ? 'Rekognition' : 'SageMaker', 'S3 + Lambda', 'AWS Region'],
    Azure: ['Client', task === 'NLP' ? 'AI Language' : task === 'Computer Vision' ? 'AI Vision' : 'Azure ML', 'Blob + Functions', 'Azure Region'],
    GCP: ['Client', task === 'NLP' ? 'Natural Language AI' : task === 'Computer Vision' ? 'Cloud Vision' : 'Vertex AI', 'Cloud Storage + Run', 'GCP Region'],
  };
  const chooseTask = (value: string) => { setTask(value); setRunning(false); };
  const chooseProvider = (value: string) => { setProvider(value); setRunning(false); };
  return <div className="sim-grid">
    <SimCard title="Select an AI workload">
      <ChoiceGroup value={task} options={['NLP', 'Computer Vision', 'Predictive Analytics']} onChange={chooseTask} label="AI use case" />
      <div className="provider-picker">
        {(['AWS', 'Azure', 'GCP'] as const).map(name => <button key={name} className={`provider-card ${provider === name ? 'provider-selected' : ''}`}
          onClick={() => chooseProvider(name)}><span className={`provider-mark mark-${name.toLowerCase()}`}>{name === 'AWS' ? 'a' : name === 'Azure' ? 'A' : 'G'}</span><strong>{name}</strong><small>{provider === name ? 'Selected platform' : 'Choose platform'}</small></button>)}
      </div>
      <PacketPath stops={stacks[provider]} running={running} />
      <div className="diagram-row">{stacks[provider].map((step, index) =>
        <DiagramNode key={step} icon={index === 0 ? <Wifi size={16} /> : index === 1 ? <BrainCircuit size={16} /> : <Boxes size={16} />}
          title={step} subtitle={index === 0 ? `${task} input` : index === 1 ? 'Managed AI service' : 'Cloud infrastructure'} active={running} />)}</div>
      <ActionButton onClick={() => setRunning(value => !value)}>{running ? 'Pause pipeline' : 'Run AI pipeline'}</ActionButton>
    </SimCard>
    <SimCard title="What happens to the packet?">
      <PacketLog entries={running ? [
        `${task} · request accepted`,
        `${provider} endpoint · model selected`,
        `${stacks[provider][1]} · inference complete`,
        'Response · prediction returned',
      ] : [`${task} pipeline is ready`, `Platform: ${provider}`, 'Select Run AI pipeline to inspect each hop']} />
      <div className="usecase-chips"><span><BrainCircuit size={13} /> {task}</span><span><Cloud size={13} /> {provider} managed services</span></div>
      <div className="note-card"><Sparkles size={16} /><p>Cloud providers package trained AI capabilities as managed endpoints. Teams can choose a service by task, send data through its API, and receive a prediction without provisioning the model infrastructure themselves.</p></div>
    </SimCard>
  </div>;
}

export default function Unit1CloudBasics() {
  return <UnitWorkspace number="01" title="Cloud Computing & AI Integration"
    summary="Build a mental model of cloud services, deployment choices, and where AI fits in the stack."
    concepts={[
      { title: 'Cloud characteristics & service models', description: 'Compare the responsibility boundary of IaaS, PaaS, and SaaS, then toggle the five NIST characteristics to see pooled capacity respond.', content: <ServiceModels /> },
      { title: 'Deployment models', description: 'Change the cloud topology and workload sensitivity. Send a packet and inspect how a policy-aware router chooses a destination.', content: <DeploymentModels /> },
      { title: 'AI & cloud convergence', description: 'Balance dataset size against GPU capacity to see elasticity benefits alongside latency, bandwidth, and data-gravity costs.', content: <Convergence /> },
      { title: 'AI use cases & cloud providers', description: 'Select a workload and cloud provider to trace a request through a representative managed-service pipeline.', content: <UseCases /> },
    ]} />;
}
