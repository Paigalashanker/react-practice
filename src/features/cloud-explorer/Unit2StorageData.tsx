import { useState } from 'react';
import { Archive, Boxes, Cloud, Database, HardDrive, Layers3, MemoryStick, Server, Timer, Zap } from 'lucide-react';
import { ActionButton, ChoiceGroup, DiagramNode, Metric, PacketLog, PacketPath, RangeControl, SimCard, StatusLine, UnitWorkspace } from './components';

function StorageRouter() {
  const [data, setData] = useState('Unstructured · JSON / images');
  const [running, setRunning] = useState(false);
  const structured = data.startsWith('Structured');
  const target = structured ? 'BigQuery warehouse' : 'S3 / Azure Blob lake';
  return <div className="sim-grid">
    <SimCard title="Route an incoming dataset">
      <ChoiceGroup value={data} options={['Unstructured · JSON / images', 'Structured · SQL tables']} onChange={value => { setData(value); setRunning(false); }} label="Dataset format" />
      <div className="data-ingest">
        <DiagramNode icon={structured ? <Database size={17} /> : <Layers3 size={17} />} title={structured ? 'SQL table' : 'JSON + images'} subtitle={structured ? 'Defined columns & types' : 'Mixed files, evolving shape'} active />
        <span className="ingest-arrow">→</span>
        <DiagramNode icon={<Cloud size={17} />} title={target} subtitle={structured ? 'Google BigQuery' : 'Amazon S3 / Azure Blob'} active={running} />
      </div>
      <PacketPath stops={['Ingestion', structured ? 'Schema validation' : 'Raw object store', target]} running={running} tone={structured ? 'violet' : 'cyan'} />
      <div className="badge-row"><span className={structured ? 'schema-badge' : ''}>{structured ? 'SCHEMA-ON-WRITE' : 'SCHEMA-ON-READ'}</span><span>{structured ? 'Validate before loading' : 'Interpret when queried'}</span></div>
      <ActionButton onClick={() => setRunning(value => !value)}>{running ? 'Pause ingestion' : 'Ingest dataset'}</ActionButton>
    </SimCard>
    <SimCard title="Storage architecture">
      <div className="storage-compare">
        <div className={`storage-choice ${!structured ? 'storage-selected' : ''}`}><Layers3 size={19} /><strong>Data lake</strong><small>Amazon S3 · Azure Blob</small><span>Raw files • flexible schema</span></div>
        <div className={`storage-choice ${structured ? 'storage-selected' : ''}`}><Database size={19} /><strong>Data warehouse</strong><small>Google BigQuery</small><span>Curated tables • analytics</span></div>
      </div>
      <PacketLog entries={running ? [
        'dataset received · format inspected',
        structured ? 'columns validated · schema applied' : 'objects stored · original format retained',
        `${target} · ${structured ? 'query-ready table created' : 'raw data available for discovery'}`,
      ] : ['Awaiting an ingestion choice', 'Lake preserves raw variety; warehouse organizes for queries']} />
      <StatusLine good={running}>{running ? `${data.split(' · ')[0]} data is flowing to the matching storage pattern.` : 'Choose a data shape to route the ingest stream.'}</StatusLine>
    </SimCard>
  </div>;
}

function Virtualization() {
  const [elastic, setElastic] = useState(false);
  const [vms, setVms] = useState(3);
  const vmCount = elastic ? Math.min(6, Math.max(2, Math.ceil(vms * 1.5))) : vms;
  return <div className="sim-grid">
    <SimCard title="Physical host → isolated virtual machines">
      <div className="host-visual"><div className="host-header"><Server size={18} /><span>BARE-METAL HOST</span><strong>32 vCPU · 128 GB RAM</strong></div>
        <div className="hypervisor"><span>HYPERVISOR</span><div className="vm-slices">{Array.from({ length: 6 }, (_, index) =>
          <div className={`vm-slice ${index < vmCount ? 'vm-live' : ''}`} key={index}><Boxes size={16} /><b>VM {index + 1}</b><small>{index < vmCount ? `${Math.floor(32 / vmCount)} vCPU · ${Math.floor(128 / vmCount)} GB` : 'Unallocated'}</small></div>)}</div></div>
      </div>
      <RangeControl label="Initial virtual machines" value={vms} min={1} max={6} unit=" VMs" onChange={setVms} />
      <ActionButton onClick={() => setElastic(value => !value)}>{elastic ? 'Release elastic instances' : 'Auto-provision for demand'}</ActionButton>
      <StatusLine>{elastic ? `${vmCount} instances provisioned from the shared host pool.` : 'Hypervisor isolates each guest operating system.'}</StatusLine>
    </SimCard>
    <SimCard title="Isolation & elasticity">
      <div className="metric-grid"><Metric label="Host capacity" value="32" unit=" vCPU" /><Metric label="Running VMs" value={vmCount} trend={elastic ? 'Elastic scale-out' : 'Fixed allocation'} good={elastic} /></div>
      <div className="elastic-timeline"><span>Request arrives</span><span className={elastic ? 'timeline-active' : ''}>Scheduler evaluates</span><span className={elastic ? 'timeline-active' : ''}>VM ready</span><div className="timeline-line"><i style={{ width: elastic ? '100%' : '34%' }} /></div></div>
      <PacketPath stops={['Hardware', 'Hypervisor', 'VMs', 'Workload']} running={elastic} tone="violet" />
      <div className="note-card"><MemoryStick size={16} /><p>A <strong>hypervisor</strong> abstracts physical CPU and memory into isolated guests. Elastic computing adds a control loop that provisions or releases instances as demand changes.</p></div>
    </SimCard>
  </div>;
}

function DistributedProcessing() {
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const run = () => { setRunning(value => !value); setStep(value => value + 1); };
  const spark = running || step > 0;
  const hadoop = running && step % 2 === 0;
  return <div className="sim-grid sim-grid-wide">
    <SimCard title="Same job · different execution path">
      <div className="engine-race">
        <div className={`engine-column ${hadoop ? 'engine-running' : ''}`}><div className="engine-heading"><span className="engine-logo hadoop-mark">H</span><div><strong>Apache Hadoop</strong><small>MapReduce · disk between stages</small></div></div>
          <div className="engine-stages">{['Input blocks', 'Map workers', 'Shuffle / disk', 'Reduce output'].map((name, i) =>
            <div className={`engine-stage ${running && i <= 2 ? 'stage-active' : ''}`} key={name}><span>{i + 1}</span><strong>{name}</strong>{i === 2 && <HardDrive size={14} />}</div>)}</div>
          <div className="disk-hop"><HardDrive size={13} /> Intermediate results written to disk</div>
        </div>
        <div className={`engine-column ${spark ? 'engine-running' : ''}`}><div className="engine-heading"><span className="engine-logo spark-mark">S</span><div><strong>Apache Spark</strong><small>RDD / DataFrame · in-memory</small></div></div>
          <div className="engine-stages">{['Input blocks', 'Transform RDD', 'Cache in memory', 'Aggregate output'].map((name, i) =>
            <div className={`engine-stage ${spark && i <= 3 ? 'stage-spark' : ''}`} key={name}><span>{i + 1}</span><strong>{name}</strong>{i === 2 && <Zap size={14} />}</div>)}</div>
          <div className="memory-hop"><Zap size={13} /> Partitions cached in worker RAM</div>
        </div>
      </div>
      <ActionButton onClick={run}>{running ? 'Pause execution' : step ? 'Run job again' : 'Run job'}</ActionButton>
    </SimCard>
    <SimCard title="Execution trace">
      <PacketPath stops={['Input', 'Map / Transform', 'Shuffle', 'Reduce / Aggregate']} running={running} tone="cyan" />
      <div className="metric-grid"><Metric label="Hadoop intermediate I/O" value={hadoop ? '3' : '0'} unit=" disk writes" /><Metric label="Spark cached partitions" value={spark ? '12' : '0'} unit=" blocks" trend="In-memory reuse" good={spark} /></div>
      <PacketLog entries={step ? [
        'input split · 12 data partitions',
        `Hadoop · ${hadoop ? 'spill intermediate map output to disk' : 'MapReduce workers ready'}`,
        `Spark · ${spark ? 'RDD partitions cached in worker memory' : 'waiting for job'}`,
        running ? 'workers · processing distributed task' : 'job · execution paused',
      ] : ['No job submitted yet', 'Compare disk-backed stages with in-memory processing']} />
    </SimCard>
  </div>;
}

function LifecycleCost() {
  const [age, setAge] = useState(12);
  const [running, setRunning] = useState(false);
  const tier = age < 30 ? 'Hot storage' : age < 90 ? 'Cool / infrequent access' : age < 365 ? 'Cold storage' : 'Glacier archive';
  const cost = Math.max(2, Math.round(120 / (1 + age / 45)));
  const tierStops = ['Hot', 'Cool', 'Cold', 'Archive'];
  return <div className="sim-grid">
    <SimCard title="Lifecycle policy timeline">
      <RangeControl label="Object age" value={age} min={0} max={365} unit=" days" onChange={value => { setAge(value); setRunning(false); }} leftHint="New data" rightHint="1 year" />
      <div className="tier-timeline">{tierStops.map((name, index) => {
        const cutoff = [0, 30, 90, 365][index];
        const active = (index === 0 && age < 30) || (index === 1 && age >= 30 && age < 90) || (index === 2 && age >= 90 && age < 365) || (index === 3 && age >= 365);
        return <div className={`tier-stop ${active ? 'tier-current' : age >= cutoff ? 'tier-passed' : ''}`} key={name}>
          <span>{name === 'Hot' ? <Zap size={16} /> : name === 'Cool' ? <Cloud size={16} /> : name === 'Cold' ? <Archive size={16} /> : <Database size={16} />}</span>
          <strong>{name}</strong><small>{[0, 30, 90, 365][index]} days</small>
        </div>;
      })}</div>
      <div className="data-packet-card"><Database size={19} /><div><strong>training-events.parquet</strong><small>Current tier: {tier}</small></div><span className="data-age">{age}d</span></div>
      <ActionButton onClick={() => setRunning(value => !value)}>{running ? 'Pause lifecycle flow' : 'Advance lifecycle policy'}</ActionButton>
      <PacketPath stops={tierStops} running={running} tone="cyan" />
    </SimCard>
    <SimCard title="Monthly storage cost">
      <div className="cost-meter"><div className="cost-value">${cost}<small>/ month</small></div><div className="cost-bars">{[100, 72, 43, 18].map((height, index) =>
        <span className={index === (age < 30 ? 0 : age < 90 ? 1 : age < 365 ? 2 : 3) ? 'cost-active' : ''} style={{ height: `${height}%` }} key={height} />)}</div><div className="cost-labels"><span>Hot</span><span>Cool</span><span>Cold</span><span>Archive</span></div></div>
      <Metric label="Estimated monthly cost" value={`$${cost}`} trend={age >= 30 ? 'Lower access cost' : 'Frequent access tier'} good={age >= 30} />
      <div className="note-card"><Timer size={16} /><p>Lifecycle rules transition aged data automatically. As access frequency drops, moving from <strong>hot → cool → cold → archive</strong> reduces storage spend, with increasing retrieval time.</p></div>
    </SimCard>
  </div>;
}

export default function Unit2StorageData() {
  return <UnitWorkspace number="02" title="Storage, Computing & Data Processing"
    summary="Trace how data is stored, compute is virtualized, and distributed jobs move through a cloud."
    concepts={[
      { title: 'Cloud storage: lakes & warehouses', description: 'Route structured and unstructured data to a lake or warehouse and compare schema-on-read with schema-on-write.', content: <StorageRouter /> },
      { title: 'Virtualization & elastic computing', description: 'Inspect how a hypervisor divides physical capacity into isolated VMs, then provision extra instances on demand.', content: <Virtualization /> },
      { title: 'Hadoop vs. Spark processing', description: 'Run a distributed job side-by-side to compare Hadoop MapReduce disk I/O with Spark’s in-memory RDD/DataFrame execution.', content: <DistributedProcessing /> },
      { title: 'Ingestion lifecycle & cost optimization', description: 'Move data along a 0–365 day lifecycle and watch storage tier and estimated monthly cost update together.', content: <LifecycleCost /> },
    ]} />;
}
