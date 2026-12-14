import { useState } from 'react';
import { Activity, Archive, BarChart3, Database, LockKeyhole, MapPin, Radio, Server, ShieldCheck, Timer, Zap } from 'lucide-react';
import { ActionButton, ChoiceGroup, Metric, PacketLog, PacketPath, RangeControl, SimCard, StatusLine, Toggle, UnitWorkspace } from '../cloud-explorer/components';
import ExplorerShell, { type ExplorerUnit } from '../explorers-hub/ExplorerShell';
import { ArchitectureCanvas, makeFlowEdges, makeFlowNodes } from '../explorers-hub/ArchitectureCanvas';
import './big-data.css';

function FiveVs() {
  const [values, setValues] = useState([70, 55, 62, 80, 68]);
  const names = ['Volume', 'Velocity', 'Variety', 'Veracity', 'Value'];
  const update = (index: number, value: number) => setValues(current => current.map((item, i) => i === index ? value : item));
  return <div className="sim-grid">
    <SimCard title="Shape a data workload · 5Vs">
      {names.map((name, index) => <RangeControl key={name} label={name} value={values[index]} min={0} max={100} unit=" pts" onChange={value => update(index, value)} leftHint={index === 0 ? 'Small' : 'Low'} rightHint={index === 1 ? 'Real time' : 'High'} />)}
      <div className="v-bars">{values.map((value, index) => <div key={names[index]}><span style={{ height: `${value}%` }} /><strong>{names[index]}</strong><small>{value}</small></div>)}</div>
    </SimCard>
    <SimCard title="System response">
      <div className="metric-grid"><Metric label="Ingest pressure" value={`${Math.round((values[0] + values[1]) / 2)}%`} trend={values[1] > 70 ? 'Streaming path' : 'Batch-friendly'} good={values[1] > 70} />
        <Metric label="Schema flexibility" value={`${values[2]}%`} /><Metric label="Trust checks" value={`${values[3]}%`} trend={values[3] < 40 ? 'Validate at ingest' : 'Quality signals active'} good={values[3] >= 40} /><Metric label="Usefulness score" value={`${values[4]}%`} /></div>
      <PacketPath stops={['Sources', 'Ingest', values[1] > 70 ? 'Stream bus' : 'Batch queue', 'Analytics']} running tone="cyan" />
      <div className="note-card"><Activity size={16} /><p>The five Vs describe data scale and usefulness: <strong>Volume, Velocity, Variety, Veracity, and Value.</strong> Their shape influences ingest, storage, validation, and processing choices.</p></div>
    </SimCard>
  </div>;
}

function NoSqlQuery() {
  const [model, setModel] = useState('Document');
  const [query, setQuery] = useState(false);
  const details: Record<string, { sample: string; route: string[]; note: string }> = {
    'Key-Value': { sample: 'GET session:8f3a → {userId, token}', route: ['Key', 'Hash lookup', 'Value'], note: 'Fast lookup by a unique key; ideal for cache and session state.' },
    Columnar: { sample: 'SELECT device, avg(temp) FROM sensor_ts', route: ['Row key', 'Column family', 'Time range'], note: 'Wide rows and sparse columns suit high-volume time-series and event data.' },
    Document: { sample: 'db.orders.find({status:"open"})', route: ['JSON document', 'Index', 'Matched records'], note: 'Flexible nested documents model evolving application objects.' },
    Graph: { sample: 'MATCH (u)-[:FOLLOWS]->(v) RETURN v', route: ['Start vertex', 'Relationship', 'Neighbor'], note: 'Traverse explicit relationships for connected data and recommendations.' },
  };
  return <div className="sim-grid">
    <SimCard title="Choose a NoSQL data model">
      <ChoiceGroup value={model} options={Object.keys(details)} onChange={value => { setModel(value); setQuery(false); }} label="NoSQL model" />
      <div className="query-editor"><span>QUERY</span><code>{details[model].sample}</code></div>
      <ArchitectureCanvas nodes={makeFlowNodes(details[model].route.map((label, index) => [`n${index}`, label, index === 0 ? 'request' : 'data hop', index === 0 ? 'source' : index === 2 ? 'output' : 'storage']))}
        edges={makeFlowEdges(['n0', 'n1', 'n2'], query)} />
      <ActionButton onClick={() => setQuery(value => !value)}>{query ? 'Run query again' : 'Execute query'}</ActionButton>
    </SimCard>
    <SimCard title="Query inspector">
      <PacketLog entries={query ? [`${model} request · accepted`, `${details[model].route[1]} · index / partition resolved`, `${details[model].route[2]} · matching data returned`] : ['Query is ready to run', 'Select a model to change the query path']} />
      <div className="note-card"><Database size={16} /><p>{details[model].note}</p></div>
      <StatusLine>{query ? `${model} query completed in ${model === 'Key-Value' ? '4' : '18'} ms.` : 'Choose Execute query to inspect each hop.'}</StatusLine>
    </SimCard>
  </div>;
}

function HdfsReplication() {
  const [failed, setFailed] = useState(-1);
  const [repair, setRepair] = useState(false);
  const [block, setBlock] = useState(1);
  const nodes = [0, 1, 2];
  const killNode = (node: number) => { setFailed(node); setRepair(false); };
  return <div className="sim-grid">
    <SimCard title="HDFS · 128 MB block / replication factor 3">
      <div className="hdfs-file"><Database size={16} /><strong>events-2026.parquet</strong><span>384 MB · 3 blocks × 128 MB</span></div>
      {[1, 2, 3].map(number => <div className="hdfs-block" key={number}><span>BLOCK {number}</span><div className="replica-row">{nodes.map(node =>
        <button className={`replica-node ${failed === node && !repair ? 'replica-failed' : 'replica-healthy'} ${repair && node === failed ? 'replica-restored' : ''}`} onClick={() => killNode(node)} key={`${number}-${node}`}>
          <Server size={13} /><strong>DN-{node + 1}</strong><small>{failed === node && !repair ? 'unavailable' : 'replica copy'}</small>
        </button>)}</div></div>)}
      <div className="sim-actions"><ActionButton onClick={() => killNode(failed < 0 ? 0 : (failed + 1) % 3)}>Kill DataNode {failed < 0 ? '1' : String((failed + 1) % 3 + 1)}</ActionButton><ActionButton secondary onClick={() => setRepair(true)}>Self-heal replicas</ActionButton></div>
      <StatusLine good={failed < 0 || repair}>{failed >= 0 && !repair ? `DataNode ${failed + 1} failed. Other replicas remain readable.` : repair ? 'NameNode scheduled replacement replicas on healthy nodes.' : 'Each 128 MB block has three copies across DataNodes.'}</StatusLine>
    </SimCard>
    <SimCard title="MapReduce + YARN data locality">
      <RangeControl label="Selected HDFS block" value={block} min={1} max={3} onChange={setBlock} />
      <PacketPath stops={['NameNode', `DN-${block}`, 'YARN container', 'Reducer']} running tone="cyan" />
      <div className="metric-grid"><Metric label="Block size" value="128" unit=" MB" /><Metric label="Replication factor" value="3×" /><Metric label="Locality" value={failed === block - 1 && !repair ? 'Remote' : 'Node-local'} trend={failed === block - 1 && !repair ? 'Reassign task' : 'Less network traffic'} good={failed !== block - 1 || repair} /></div>
      <PacketLog entries={['NameNode · block locations resolved', `YARN · task prefers DataNode ${block}`, failed === block - 1 && !repair ? 'scheduler · failed node skipped' : 'Map task · scheduled data-local', 'MapReduce · shuffle output ready']} />
    </SimCard>
  </div>;
}

function LocalityFlow() {
  const [step, setStep] = useState(0);
  const steps = ['Split input', 'Map local blocks', 'Shuffle keys', 'Reduce output'];
  const nodes = makeFlowNodes([
    ['blocks', 'HDFS blocks', '128 MB partitions', 'storage'],
    ['yarn', 'YARN scheduler', 'locality-aware', 'compute'],
    ['maps', 'Map tasks', 'key / value pairs', 'compute'],
    ['reduce', 'Reducers', 'final aggregation', 'output'],
  ]);
  return <div className="sim-grid">
    <SimCard title="Locality-aware MapReduce">
      <ArchitectureCanvas nodes={nodes} edges={makeFlowEdges(['blocks', 'yarn', 'maps', 'reduce'], step > 0)} />
      <div className="mlp-stages">{steps.map((name, index) => <button key={name} className={index < step ? 'mlp-stage-active' : ''} onClick={() => setStep(index + 1)}><span>{index < step ? '✓' : index + 1}</span>{name}</button>)}</div>
      <ActionButton onClick={() => setStep(value => value >= steps.length ? 0 : value + 1)}>Advance job stage</ActionButton>
    </SimCard>
    <SimCard title="Scheduler trace">
      <Metric label="Current stage" value={step ? steps[Math.min(step - 1, steps.length - 1)] : 'Ready'} />
      <PacketLog entries={step ? steps.slice(0, step).map((name, index) => `${name} · ${index === 1 ? 'scheduled close to data' : 'complete'}`) : ['YARN application · waiting', 'Scheduler aims for node-local input blocks']} />
      <div className="note-card"><MapPin size={16} /><p>YARN allocates containers across a cluster. When possible, it runs map work near HDFS replicas to avoid moving large input blocks across the network.</p></div>
    </SimCard>
  </div>;
}

function SparkDag() {
  const [run, setRun] = useState(false);
  const [wide, setWide] = useState(false);
  const ids = wide ? ['read', 'filter', 'shuffle', 'aggregate'] : ['read', 'filter', 'map', 'collect'];
  const nodes = makeFlowNodes([
    ['read', 'Read parquet', 'DataFrame source', 'storage'],
    ['filter', 'Filter rows', 'narrow transform', 'compute'],
    [ids[2], wide ? 'Shuffle / repartition' : 'Map partitions', wide ? 'wide dependency · disk + network' : 'narrow dependency · no shuffle', 'compute'],
    [ids[3], wide ? 'Aggregate by key' : 'Collect result', 'Spark action', 'output'],
  ]);
  return <div className="sim-grid">
    <SimCard title="Spark DAG · transformation dependencies">
      <Toggle label="Insert wide transformation" checked={wide} onChange={value => { setWide(value); setRun(false); }} detail="repartition / groupByKey triggers shuffle" />
      <ArchitectureCanvas nodes={nodes} edges={makeFlowEdges(ids, run)} />
      <ActionButton onClick={() => setRun(value => !value)}>{run ? 'Pause Spark job' : 'Run Spark DAG'}</ActionButton>
      <StatusLine good={!wide || run}>{wide ? 'Wide dependency redistributes partitions across executors.' : 'Narrow dependencies process partitions in place.'}</StatusLine>
    </SimCard>
    <SimCard title="Execution plan">
      <div className={`shuffle-meter ${wide ? 'shuffle-active' : ''}`}><span>Network shuffle</span><div><i style={{ width: wide ? '76%' : '12%' }} /></div><strong>{wide ? 'WIDE' : 'NARROW'}</strong></div>
      <PacketLog entries={run ? [
        'Spark driver · DAG optimized',
        wide ? 'stage boundary · shuffle files written' : 'executor · partitions pipelined in memory',
        wide ? 'exchange · repartition across workers' : 'stage · task per input partition',
        'action · DataFrame result materialized',
      ] : ['Spark driver · plan ready', 'Toggle a wide dependency to add a shuffle boundary']} />
    </SimCard>
  </div>;
}

function MllibPipeline() {
  const [step, setStep] = useState(0);
  const stages = ['DataFrame', 'FeatureAssembler', 'Estimator', 'Model'];
  return <div className="sim-grid">
    <SimCard title="MLlib feature-to-model pipeline">
      <ArchitectureCanvas nodes={makeFlowNodes([
        ['df', stages[0], 'distributed rows', 'source'],
        ['features', stages[1], 'vectorize columns', 'compute'],
        ['fit', stages[2], 'fit LogisticRegression', 'compute'],
        ['model', stages[3], 'transform / predict', 'output'],
      ])} edges={makeFlowEdges(['df', 'features', 'fit', 'model'], step > 0)} />
      <ActionButton onClick={() => setStep(value => value >= 4 ? 0 : value + 1)}>Advance pipeline stage</ActionButton>
    </SimCard>
    <SimCard title="Stage inspector">
      <div className="training-stages">{stages.map((name, index) => <div key={name} className={`training-stage ${step > index ? 'training-done' : ''}`}>
        <span>{step > index ? '✓' : index + 1}</span><strong>{name}</strong><small>{['Input data', 'Build feature vector', 'Train estimator', 'Score new records'][index]}</small>
      </div>)}</div>
      <PacketLog entries={step ? stages.slice(0, step).map((name, index) => `${name} · ${index === 2 ? 'distributed fit complete' : 'stage complete'}`) : ['MLlib Pipeline · waiting for stage advancement', 'Transformations and estimators compose as a DAG']} />
    </SimCard>
  </div>;
}

function StreamWindows() {
  const [windowType, setWindowType] = useState('Tumbling');
  const [size, setSize] = useState(20);
  const [tick, setTick] = useState(0);
  const width = windowType === 'Session' ? Math.min(42, size * 1.4) : size;
  return <div className="sim-grid">
    <SimCard title="Watermarks & event-time windows">
      <ChoiceGroup value={windowType} options={['Tumbling', 'Sliding', 'Session']} onChange={setWindowType} label="Window type" />
      <RangeControl label="Window duration" value={size} min={5} max={60} unit=" sec" onChange={setSize} leftHint="5 seconds" rightHint="60 seconds" />
      <div className="stream-timeline"><div className="event-points">{Array.from({ length: 16 }, (_, i) => <span key={i} style={{ left: `${5 + i * 6}%` }} />)}</div>
        <div className="event-axis"><span>event time →</span><span>watermark {tick ? `+${tick}s` : '00:00'}</span></div>
        <div className="window-lanes">{[0, 1, 2].map(index => <div className={`window-lane ${index === 1 ? 'window-highlight' : ''}`} key={index} style={{ width: `${width}%`, left: `${index * (windowType === 'Sliding' ? width / 2 : width + 3)}%` }}>
          <span>{windowType} {index + 1}</span></div>)}</div></div>
      <ActionButton onClick={() => setTick(value => value + 5)}>Advance event-time watermark</ActionButton>
    </SimCard>
    <SimCard title="Window semantics">
      <div className="metric-grid"><Metric label="Window strategy" value={windowType} /><Metric label="Window size" value={size} unit=" sec" /><Metric label="Watermark" value={tick ? `+${tick}s` : '00:00'} /></div>
      <PacketLog entries={[
        `events · ${windowType.toLowerCase()} window selected`,
        windowType === 'Tumbling' ? 'boundary · fixed, non-overlapping intervals' : windowType === 'Sliding' ? 'boundary · overlapping intervals, configurable hop' : 'boundary · close after inactivity gap',
        `watermark · late data threshold ${tick}s`,
      ]} />
      <div className="note-card"><Timer size={16} /><p>Tumbling windows partition time; sliding windows overlap by a hop; session windows group activity separated by an inactivity gap. Watermarks bound how long the engine waits for late events.</p></div>
    </SimCard>
  </div>;
}

function RealtimePipelines() {
  const [domain, setDomain] = useState('Fraud');
  const [running, setRunning] = useState(false);
  const pipelines: Record<string, string[]> = {
    Fraud: ['Card events', 'Velocity features', 'Fraud score', 'Alert'],
    IoT: ['Sensor telemetry', 'Threshold window', 'Anomaly score', 'Device action'],
    Healthcare: ['Vital signs', 'Patient window', 'Risk model', 'Care alert'],
  };
  return <div className="sim-grid">
    <SimCard title="Select a streaming use case">
      <ChoiceGroup value={domain} options={Object.keys(pipelines)} onChange={value => { setDomain(value); setRunning(false); }} label="Pipeline domain" />
      <div className="domain-pipeline">{pipelines[domain].map((stage, index) => <div key={stage}><span>{index === 0 ? <Radio size={15} /> : index === 3 ? <ShieldCheck size={15} /> : <Zap size={15} />}</span><strong>{stage}</strong><small>{['event source', 'stream transform', 'online inference', 'action'][index]}</small></div>)}</div>
      <PacketPath stops={pipelines[domain]} running={running} tone={domain === 'Healthcare' ? 'green' : 'cyan'} />
      <ActionButton onClick={() => setRunning(value => !value)}>{running ? 'Pause event stream' : 'Start real-time pipeline'}</ActionButton>
    </SimCard>
    <SimCard title="Event-by-event inspection">
      <div className="stream-counter"><span>EVENTS / SEC</span><strong className="tabular">{running ? domain === 'IoT' ? '8,420' : domain === 'Fraud' ? '2,105' : '680' : '0'}</strong><i className={running ? 'counter-active' : ''} /></div>
      <PacketLog entries={running ? [
        `${pipelines[domain][0]} · event accepted`,
        `${pipelines[domain][1]} · event-time features ready`,
        `${pipelines[domain][2]} · online model score ${domain === 'Fraud' ? '0.94' : '0.81'}`,
        `${pipelines[domain][3]} · emitted in 42 ms`,
      ] : ['Stream processor · waiting for event source', 'Choose Start to trace the real-time event path']} />
    </SimCard>
  </div>;
}

function DriftMonitor() {
  const [drift, setDrift] = useState(22);
  const [window, setWindow] = useState(30);
  const alert = drift > 65;
  return <div className="sim-grid">
    <SimCard title="Live feature drift monitor">
      <RangeControl label="Feature distribution shift" value={drift} min={0} max={100} unit=" pts" onChange={setDrift} leftHint="Baseline" rightHint="Shifted" />
      <RangeControl label="Rolling event window" value={window} min={5} max={120} unit=" min" onChange={setWindow} />
      <div className={`drift-gauge ${alert ? 'drift-alert-active' : ''}`}><span>Population stability index</span><strong>{(drift / 100).toFixed(2)}</strong><div><i style={{ width: `${drift}%` }} /></div><small>{alert ? 'ALERT · investigate feature drift' : 'Within monitoring threshold'}</small></div>
      <div className="drift-sparkline">{Array.from({ length: 30 }, (_, i) => <span key={i} style={{ height: `${Math.min(96, 10 + (i * 13 + drift * (i > 21 ? .8 : .3)) % 76)}%` }} />)}</div>
    </SimCard>
    <SimCard title="Monitoring action">
      <StatusLine good={!alert}>{alert ? 'Feature distribution crossed the alert threshold.' : 'Feature distribution remains within baseline.'}</StatusLine>
      <PacketLog entries={[
        `window · last ${window} minutes aggregated`,
        `PSI · ${(drift / 100).toFixed(2)} computed`,
        alert ? 'alert · data science review requested' : 'monitor · no action required',
        'lineage · source feature statistics retained',
      ]} />
      <div className="note-card"><BarChart3 size={16} /><p>Streaming drift checks compare current feature distributions with a training baseline. Alerts can trigger review, retraining, or a rollback before data changes silently degrade model quality.</p></div>
    </SimCard>
  </div>;
}

function LakehouseGovernance() {
  const [layer, setLayer] = useState('Gold');
  const [role, setRole] = useState('Data analyst');
  const access: Record<string, string[]> = {
    'Data analyst': ['Read', 'Read', 'Read'],
    'Data engineer': ['Read / Write', 'Read / Write', 'Read'],
    'ML service': ['Read', 'Read', 'Read / Write'],
  };
  const names = ['Bronze', 'Silver', 'Gold'];
  const selectedIndex = names.indexOf(layer);
  return <div className="sim-grid">
    <SimCard title="Medallion data lineage">
      <div className="medallion-layers">{names.map((name, index) => <button key={name} className={`medallion-layer layer-${name.toLowerCase()} ${layer === name ? 'medallion-selected' : ''}`} onClick={() => setLayer(name)}>
        <span>{index + 1}</span><strong>{name}</strong><small>{['Raw landing · immutable', 'Cleaned · validated schema', 'Curated · business-ready'][index]}</small></button>)}</div>
      <ArchitectureCanvas nodes={makeFlowNodes(names.map((name, index) => [`layer-${index}`, name, ['raw events', 'validated records', 'trusted aggregates'][index], index === 0 ? 'source' : index === 2 ? 'output' : 'storage']))}
        edges={makeFlowEdges(names.map((_, index) => `layer-${index}`), true)} />
      <PacketPath stops={names} running tone="cyan" />
    </SimCard>
    <SimCard title="Role-based access control">
      <ChoiceGroup value={role} options={Object.keys(access)} onChange={setRole} label="Data role" />
      <div className="access-matrix"><div className="access-row access-head"><span>Role</span>{names.map(name => <span key={name}>{name}</span>)}</div>
        {Object.entries(access).map(([name, permissions]) => <div className={`access-row ${role === name ? 'access-selected' : ''}`} key={name}><strong>{name}</strong>{permissions.map((permission, index) => <span key={index}>{permission}</span>)}</div>)}</div>
      <div className="layer-permission"><LockKeyhole size={15} /><span>{role} on <strong>{layer}</strong> layer</span><b>{access[role][selectedIndex]}</b></div>
      <div className="note-card"><Archive size={16} /><p>Bronze retains raw source data, Silver applies quality and schema, and Gold exposes curated products. RBAC grants role-specific access at each governed layer.</p></div>
    </SimCard>
  </div>;
}

const bigUnits: ExplorerUnit[] = [
  { title: 'Data characteristics & NoSQL', content: <UnitWorkspace number="01" title="Big Data Foundations" summary="Explore the five Vs and see how NoSQL data models answer different query shapes." concepts={[
    { title: 'The five Vs', description: 'Tune volume, velocity, variety, veracity, and value to see how data pressure influences architecture.', content: <FiveVs /> },
    { title: 'NoSQL query visualizer', description: 'Select key-value, columnar, document, or graph storage and trace a representative query.', content: <NoSqlQuery /> },
  ]} /> },
  { title: 'HDFS & MapReduce', content: <UnitWorkspace number="02" title="Distributed Storage & Compute" summary="Inspect HDFS replication, failure recovery, YARN locality, and MapReduce stages." concepts={[
    { title: 'HDFS 128 MB · 3× replication', description: 'Kill a DataNode, inspect remaining copies, then trigger replica self-healing.', content: <HdfsReplication /> },
    { title: 'MapReduce & YARN locality', description: 'Advance a job through input splitting, map, shuffle, and reduce while inspecting data-local scheduling.', content: <LocalityFlow /> },
  ]} /> },
  { title: 'Spark & MLlib', content: <UnitWorkspace number="03" title="In-Memory Analytics" summary="Compare Spark dependency widths and inspect an MLlib feature-to-model pipeline." concepts={[
    { title: 'Narrow vs. wide DAG', description: 'Insert a wide dependency and see the shuffle boundary appear across a Spark DAG.', content: <SparkDag /> },
    { title: 'MLlib pipeline', description: 'Advance a DataFrame through feature assembly, estimator fitting, and prediction.', content: <MllibPipeline /> },
  ]} /> },
  { title: 'Stream processing', content: <UnitWorkspace number="04" title="Real-Time Data Processing" summary="Shape event-time windows and trace live application streams from source to action." concepts={[
    { title: 'Tumbling, sliding & session windows', description: 'Change window semantics and size to see event-time boundaries and watermark behavior.', content: <StreamWindows /> },
    { title: 'Fraud, IoT & healthcare pipelines', description: 'Switch domains and follow live events through feature windows, inference, and actions.', content: <RealtimePipelines /> },
  ]} /> },
  { title: 'Data governance', content: <UnitWorkspace number="05" title="Monitoring & Data Governance" summary="Detect streaming drift and trace governed data products through medallion layers." concepts={[
    { title: 'Streaming drift monitor', description: 'Adjust feature shift and event windows to trigger monitoring alerts and review actions.', content: <DriftMonitor /> },
    { title: 'Bronze, Silver, Gold & RBAC', description: 'Select a lineage layer and role to inspect data quality stages and access permissions.', content: <LakehouseGovernance /> },
  ]} /> },
];

export default function BigDataExplorer() {
  return <ExplorerShell subject="Big Data Analytics" route="/big-data-explorer" units={bigUnits} />;
}
