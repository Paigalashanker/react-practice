import { useState } from 'react';
import { AlertTriangle, Box, Check, Container, Gauge, HeartPulse, Network, Server, Workflow, X } from 'lucide-react';
import { ActionButton, ChoiceGroup, DiagramNode, Metric, PacketLog, PacketPath, RangeControl, SimCard, StatusLine, UnitWorkspace } from './components';

function Cluster() {
  const [deployed, setDeployed] = useState(false);
  const [crashed, setCrashed] = useState(false);
  const pods = crashed ? 3 : deployed ? 3 : 0;
  return <div className="sim-grid">
    <SimCard title="Container → registry → Kubernetes cluster">
      <div className="cluster-flow"><DiagramNode icon={<Box size={17} />} title="Model image" subtitle="inference:v2.1" active={deployed} />
        <span className="flow-arrow">→</span><DiagramNode icon={<Container size={17} />} title="Container registry" subtitle="Pull signed image" active={deployed} />
        <span className="flow-arrow">→</span><DiagramNode icon={<Workflow size={17} />} title="Kubernetes" subtitle="Scheduler" active={deployed} /></div>
      <div className="worker-nodes">{['Worker node A', 'Worker node B', 'Worker node C'].map((node, index) =>
        <div className={`worker-node ${deployed && !(crashed && index === 1) ? 'worker-live' : ''} ${crashed && index === 1 ? 'worker-crash' : ''}`} key={node}>
          <div className="worker-heading"><Server size={15} /><strong>{node}</strong><span>{crashed && index === 1 ? <X size={14} /> : <Check size={14} />}</span></div>
          <div className="pod-slot">{deployed && !(crashed && index === 1) ? <div className="live-pod"><Container size={13} /> inference pod</div> : <small>{crashed && index === 1 ? 'Node unavailable' : 'No scheduled pod'}</small>}</div>
        </div>)}</div>
      <div className="sim-actions">
        <ActionButton onClick={() => { setDeployed(true); setCrashed(false); }}>{deployed ? 'Redeploy model container' : 'Deploy model container'}</ActionButton>
        <ActionButton secondary onClick={() => { setDeployed(true); setCrashed(true); }}>{crashed ? 'Recover node' : 'Simulate node crash'}</ActionButton>
      </div>
      <StatusLine good={!crashed}>{crashed ? 'Worker node B failed. Kubernetes rescheduled its pod on a healthy node.' : deployed ? `${pods} model pods are scheduled and healthy.` : 'Cluster is waiting for a container image.'}</StatusLine>
    </SimCard>
    <SimCard title="Self-healing event trace">
      <PacketPath stops={['Image registry', 'Scheduler', 'Worker nodes', 'Healthy pod']} running={deployed} tone={crashed ? 'red' : 'violet'} />
      <PacketLog entries={crashed ? [
        'node-a · pod/inference-1 running',
        'node-b · heartbeat missed · NotReady',
        'controller · desired replicas 3 / available 2',
        'scheduler · pod recreated on node-c',
      ] : deployed ? [
        'registry · inference:v2.1 pulled',
        'scheduler · placement constraints checked',
        'worker nodes · 3 pods ready',
        'service · endpoint registered',
      ] : ['Kubernetes control plane · watching desired state', 'Deploy an image to create workload pods']} />
      <div className="metric-grid"><Metric label="Desired replicas" value="3" /><Metric label="Healthy pods" value={crashed ? '3' : pods} trend={crashed ? 'Self-healed' : 'Cluster state'} good /></div>
    </SimCard>
  </div>;
}

function AutoScaling() {
  const [traffic, setTraffic] = useState(2400);
  const [strategy, setStrategy] = useState('Horizontal Pod Autoscaling');
  const [active, setActive] = useState(false);
  const desired = Math.min(12, Math.max(1, Math.ceil(traffic / 800)));
  const replicas = active ? desired : 2;
  const strategyNote: Record<string, string> = {
    'Horizontal Pod Autoscaling': 'Replica count responds to current CPU / request utilization.',
    'Scheduled Scaling': 'Replica floor is raised for a known busy period, then lowered later.',
    'Predictive Scaling': 'Forecasted demand warms replicas before the traffic spike.',
  };
  return <div className="sim-grid">
    <SimCard title="Configure inference endpoint">
      <RangeControl label="Incoming traffic" value={traffic} min={10} max={10000} unit=" req/s" onChange={value => { setTraffic(value); setActive(false); }} leftHint="10 requests/s" rightHint="10,000 requests/s" />
      <ChoiceGroup value={strategy} options={['Horizontal Pod Autoscaling', 'Scheduled Scaling', 'Predictive Scaling']} onChange={value => { setStrategy(value); setActive(false); }} label="Autoscaling strategy" />
      <div className="load-balancer"><div><Network size={20} /><strong>Load balancer</strong><small>{traffic.toLocaleString()} requests / second</small></div><div className="split-arrows">↙ ↓ ↘</div></div>
      <div className="replica-grid">{Array.from({ length: 12 }, (_, index) =>
        <div className={`replica ${index < replicas ? 'replica-live' : ''}`} key={index}><Container size={14} /><span>pod-{index + 1}</span><small>{index < replicas ? `${Math.ceil(traffic / replicas)} RPS` : 'standby'}</small></div>)}</div>
      <ActionButton onClick={() => setActive(value => !value)}>{active ? 'Pause autoscaler' : 'Apply scaling strategy'}</ActionButton>
    </SimCard>
    <SimCard title="Scale decision">
      <div className="metric-grid"><Metric label="Traffic load" value={traffic.toLocaleString()} unit=" RPS" /><Metric label="Active replicas" value={replicas} trend={active ? strategy.replace('Horizontal Pod ', 'HPA ') : 'Baseline capacity'} good={active} /></div>
      <PacketPath stops={['Load balancer', 'Inference pods', 'Response']} running={active} tone="cyan" />
      <div className="note-card"><Gauge size={16} /><p><strong>{strategy}:</strong> {strategyNote[strategy]} {active && `At ${traffic.toLocaleString()} req/s, the endpoint uses ${replicas} active replicas to distribute the request stream.`}</p></div>
      <StatusLine good={active}>{active ? `Load split across ${replicas} live inference pods.` : 'Adjust traffic and apply a strategy to scale the endpoint.'}</StatusLine>
    </SimCard>
  </div>;
}

function Monitoring() {
  const [traffic, setTraffic] = useState(1600);
  const [active, setActive] = useState(false);
  const [drift, setDrift] = useState(false);
  const [tick, setTick] = useState(0);
  const run = () => { setActive(value => !value); setTick(value => value + 1); };
  const latency = active ? Math.round(32 + traffic / 500 + tick % 5 * 2) : 0;
  const error = active && traffic > 7000 ? '1.8%' : active ? '0.2%' : '—';
  return <div className="sim-grid">
    <SimCard title="Endpoint telemetry">
      <RangeControl label="Simulated traffic" value={traffic} min={100} max={10000} unit=" RPS" onChange={value => { setTraffic(value); if (active) setTick(tick + 1); }} />
      <div className="telemetry-grid"><Metric label="Latency · p95" value={active ? latency : '—'} unit={active ? ' ms' : ''} trend={active && latency > 50 ? 'Queue growing' : active ? 'Within SLO' : 'Waiting'} good={active && latency <= 50} />
        <Metric label="Throughput" value={active ? Math.min(traffic, 8000).toLocaleString() : '—'} unit={active ? ' RPS' : ''} />
        <Metric label="Error rate" value={error} trend={active && traffic > 7000 ? 'Overloaded' : active ? 'Nominal' : 'Waiting'} good={active && traffic <= 7000} />
        <Metric label="Data / model drift" value={drift ? 'ALERT' : active ? 'Clear' : '—'} trend={drift ? 'Feature shift detected' : 'Distribution stable'} good={!drift && active} /></div>
      <div className={`drift-alert ${drift ? 'drift-visible' : ''}`}><AlertTriangle size={15} /><span>{drift ? 'Drift alert: input feature distribution is outside the monitored baseline.' : 'No drift detected in current feature distribution.'}</span>
        <button onClick={() => setDrift(value => !value)}>{drift ? 'Clear' : 'Simulate drift'}</button></div>
      <ActionButton onClick={run}>{active ? 'Pause telemetry stream' : 'Start endpoint traffic'}</ActionButton>
      <PacketPath stops={['Client', 'Inference endpoint', 'Telemetry', 'Response']} running={active} tone={drift ? 'red' : 'cyan'} />
    </SimCard>
    <SimCard title="Structured live logs">
      <div className="telemetry-chart">{Array.from({ length: 28 }, (_, index) => {
        const height = active ? 16 + ((index * 19 + tick * 13 + traffic / 180) % 70) : 11 + (index * 13 % 25);
        return <span key={index} className={index > 23 && drift ? 'chart-alert' : ''} style={{ height: `${height}%` }} />;
      })}</div>
      <div className="chart-labels"><span>−30s</span><span>−15s</span><span>now</span></div>
      <div className="stream-logs">{(active ? [
        `{"level":"INFO","event":"inference","latency_ms":${latency},"model":"v2.1"}`,
        `{"level":"INFO","event":"request","throughput_rps":${traffic},"status":200}`,
        drift ? '{"level":"WARN","event":"drift","feature":"user_region","score":0.84}' : '{"level":"INFO","event":"drift_check","status":"clear"}',
        `{"level":"${traffic > 7000 ? 'WARN' : 'INFO'}","event":"endpoint","error_rate":"${error}"}`,
      ] : ['{"level":"INFO","event":"endpoint","status":"idle"}', '{"level":"INFO","event":"telemetry","status":"awaiting traffic"}']).map((line, index) =>
        <div key={`${tick}-${index}`}><span>{active ? `10:42:${String(18 + index + tick).padStart(2, '0')}` : '—'}</span><code>{line}</code></div>)}</div>
      <div className="note-card"><HeartPulse size={16} /><p>Telemetry links the packet flow to production signals: <strong>latency, throughput, errors, drift and structured logs.</strong> Operators use these signals to spot overload and model-quality changes.</p></div>
    </SimCard>
  </div>;
}

export default function Unit4AutoScaling() {
  return <UnitWorkspace number="04" title="Cloud-Native AI Deployment & Scaling"
    summary="Deploy containers, scale inference endpoints against demand, and monitor production health in real time."
    concepts={[
      { title: 'Containers & orchestration', description: 'Deploy a model image to Kubernetes worker nodes, then simulate a node failure and watch the controller self-heal.', content: <Cluster /> },
      { title: 'Scalable endpoints & autoscaling', description: 'Set traffic from 10 to 10,000 requests/s, choose a scaling strategy, and inspect how replicas share inference traffic.', content: <AutoScaling /> },
      { title: 'Production monitoring & logging', description: 'Generate endpoint traffic and inspect live latency, throughput, error rate, drift alerts, and structured JSON logs.', content: <Monitoring /> },
    ]} />;
}
