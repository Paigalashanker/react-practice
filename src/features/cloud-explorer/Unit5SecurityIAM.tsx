import { useState } from 'react';
import { Activity, AlertTriangle, Check, Cloud, Database, Fingerprint, KeyRound, LockKeyhole, Network, Scale, Shield, ShieldAlert, ShieldCheck, ShieldX, Smartphone, UserRound, X } from 'lucide-react';
import { ActionButton, Metric, PacketLog, PacketPath, RangeControl, SimCard, StatusLine, Toggle, UnitWorkspace } from './components';

function IamGatekeeper() {
  const [least, setLeast] = useState(true);
  const [valid, setValid] = useState(true);
  const [mfa, setMfa] = useState(false);
  const [sent, setSent] = useState(false);
  const allowed = least && valid && mfa;
  const route = allowed ? ['Client', 'IAM policy gate', 'AI API', '200 OK'] : ['Client', 'IAM policy gate', '403 Forbidden'];
  return <div className="sim-grid">
    <SimCard title="Set the access policy">
      <div className="toggle-list">
        <Toggle label="Principle of least privilege" detail="Token is scoped to inference:invoke only" checked={least} onChange={setLeast} />
        <Toggle label="Role / token is valid" detail="Active identity, correct audience, not expired" checked={valid} onChange={setValid} />
        <Toggle label="Multi-factor authentication" detail="Second factor present for this request" checked={mfa} onChange={setMfa} />
      </div>
      <div className="iam-identity"><UserRound size={17} /><div><strong>workload-inference-role</strong><small>Action: ai:InvokeEndpoint · Resource: /models/v2</small></div><Fingerprint size={16} /></div>
      <PacketPath stops={route} running={sent} tone={allowed ? 'green' : 'red'} />
      <ActionButton onClick={() => setSent(value => !value)}>{sent ? 'Send another API packet' : 'Send API packet'}</ActionButton>
      <StatusLine good={allowed}>{!sent ? 'Policy is configured. Send a packet to test the gateway.' : allowed ? '200 OK · identity, scope, token, and MFA checks passed.' : '403 Forbidden · access denied at the IAM policy gate.'}</StatusLine>
    </SimCard>
    <SimCard title="Hop-by-hop authorization">
      <div className="iam-hops">{[
        ['Identity resolved', valid],
        ['Permission scope checked', least],
        ['MFA requirement satisfied', mfa],
      ].map(([label, okay]) => <div key={String(label)} className={`iam-hop ${sent ? okay ? 'hop-pass' : 'hop-fail' : ''}`}>
        <span>{sent ? okay ? <Check size={14} /> : <X size={14} /> : <span className="hop-wait" />}</span><strong>{label}</strong><small>{sent ? okay ? 'PASS' : 'DENY' : 'WAITING'}</small>
      </div>)}</div>
      <div className={`iam-result ${sent ? allowed ? 'iam-allow' : 'iam-deny' : ''}`}>
        {sent ? allowed ? <ShieldCheck size={22} /> : <ShieldX size={22} /> : <LockKeyhole size={22} />}
        <div><strong>{sent ? allowed ? 'Request authorized' : '403 Forbidden' : 'IAM policy gateway'}</strong>
          <small>{sent ? allowed ? 'Least privilege + valid role + MFA' : !least ? 'Missing least-privilege permission scope' : !valid ? 'Expired or invalid bearer token' : 'MFA challenge not present' : 'Every condition must pass for access'}</small></div>
      </div>
      <PacketLog entries={sent ? [`identity · ${valid ? 'role token valid' : 'token invalid'}`, `scope · ${least ? 'inference:invoke allowed' : 'scope too broad or missing'}`, `MFA · ${mfa ? 'challenge verified' : 'second factor required'}`, allowed ? 'response · 200 OK' : 'response · 403 Forbidden'] : ['Waiting for an API request', 'Each policy condition is checked at the gateway']} />
    </SimCard>
  </div>;
}

function PrivacyFlow() {
  const [mask, setMask] = useState(false);
  const [tls, setTls] = useState(true);
  const [kms, setKms] = useState(false);
  const [sent, setSent] = useState(false);
  const secure = mask && tls && kms;
  return <div className="sim-grid">
    <SimCard title="Configure data protection">
      <div className="toggle-list">
        <Toggle label="PII anonymization / masking" detail="Replace names and identifiers before training" checked={mask} onChange={setMask} />
        <Toggle label="TLS 1.3 in transit" detail="Encrypt packet links between services" checked={tls} onChange={setTls} />
        <Toggle label="KMS encryption at rest" detail="Wrap stored data with a managed key" checked={kms} onChange={setKms} />
      </div>
      <div className="privacy-record"><div className="record-label">SOURCE RECORD <span>{mask ? 'MASKED · PII REMOVED' : 'RAW · SENSITIVE'}</span></div><code>{mask ? '{"name":"[MASKED]","email":"[REDACTED]","label":"positive"}' : '{"name":"A. Student","email":"a.student@example.edu","label":"positive"}'}</code></div>
      <PacketPath stops={['Source data', mask ? 'Masked payload' : 'Raw payload', tls ? 'TLS 1.3' : 'Network', kms ? 'KMS storage' : 'Training store']} running={sent} tone={secure ? 'green' : 'cyan'} />
      <ActionButton onClick={() => setSent(value => !value)}>{sent ? 'Re-run secure data flow' : 'Send data to training'}</ActionButton>
    </SimCard>
    <SimCard title="What can each hop see?">
      <div className="privacy-hops">{[
        { title: 'Source application', description: mask ? 'PII replaced before egress' : 'Original PII is still present', active: mask, icon: <UserRound size={15} /> },
        { title: 'Network transfer', description: tls ? 'Ciphertext protected by TLS 1.3' : 'Payload visible on the wire', active: tls, icon: <Network size={15} /> },
        { title: 'Storage / training', description: kms ? 'Encrypted with KMS-managed key' : 'At-rest encryption is disabled', active: kms, icon: <KeyRound size={15} /> },
      ].map(hop => <div className={`privacy-hop ${hop.active ? 'privacy-enabled' : 'privacy-disabled'}`} key={hop.title}>
        <span>{hop.icon}</span><div><strong>{hop.title}</strong><small>{hop.description}</small></div><span className="privacy-state">{hop.active ? <ShieldCheck size={14} /> : <AlertTriangle size={14} />}</span>
      </div>)}</div>
      <div className="cipher-blocks">{Array.from({ length: 10 }, (_, index) =>
        <span className={sent && secure ? 'cipher-on' : ''} key={index}>{sent && secure ? ['9F', '2A', 'C1', '7D', '4B'][index % 5] : '••'}</span>)}</div>
      <StatusLine good={secure}>{sent ? secure ? 'Protected flow: masked data, encrypted in transit and at rest.' : 'Flow sent with gaps in its privacy controls.' : 'Enable each control to secure the full data lifecycle.'}</StatusLine>
      <div className="compliance-chips"><span>GDPR · data minimization</span><span>HIPAA · safeguards</span><span>Encryption · transit + rest</span></div>
    </SimCard>
  </div>;
}

function PipelineDefense() {
  const [guardrails, setGuardrails] = useState(true);
  const [signing, setSigning] = useState(false);
  const [rateLimit, setRateLimit] = useState(true);
  const [attack, setAttack] = useState('Adversarial prompt');
  const attacks = ['Adversarial prompt', 'Poisoned artifact', 'Request flood'];
  const [running, setRunning] = useState(false);
  const defended = attack === 'Adversarial prompt' ? guardrails : attack === 'Poisoned artifact' ? signing : rateLimit;
  const fire = () => setRunning(value => !value);
  return <div className="sim-grid">
    <SimCard title="Configure pipeline guardrails">
      <div className="toggle-list">
        <Toggle label="Input prompt / payload guardrails" detail="Validate input schema and inspect unsafe content" checked={guardrails} onChange={setGuardrails} />
        <Toggle label="Model artifact signing" detail="Verify trusted signature before model load" checked={signing} onChange={setSigning} />
        <Toggle label="API rate limiting" detail="Throttle bursts and reject request floods" checked={rateLimit} onChange={setRateLimit} />
      </div>
      <div className="threat-selector"><span>SIMULATED THREAT</span>{attacks.map(item =>
        <button key={item} className={attack === item ? 'threat-selected' : ''} onClick={() => { setAttack(item); setRunning(false); }}>{item}</button>)}</div>
      <div className="threat-packet"><ShieldAlert size={18} /><div><strong>{attack}</strong><small>{attack === 'Adversarial prompt' ? 'Instruction override · untrusted input' : attack === 'Poisoned artifact' ? 'Unsigned model weights · unknown origin' : 'Burst traffic · above configured quota'}</small></div><span className="threat-badge">UNTRUSTED</span></div>
      <PacketPath stops={['Ingress', 'Defense gate', 'Model endpoint']} running={running} tone={running && defended ? 'green' : running ? 'red' : 'violet'} />
      <ActionButton onClick={fire}>{running ? 'Reset threat simulation' : 'Send threat packet'}</ActionButton>
    </SimCard>
    <SimCard title="Defense decision">
      <div className={`defense-result ${running ? defended ? 'defense-blocked' : 'defense-open' : ''}`}>
        {running ? defended ? <ShieldCheck size={22} /> : <AlertTriangle size={22} /> : <Shield size={22} />}
        <div><strong>{running ? defended ? 'Threat blocked' : 'Threat reached model' : 'Waiting for threat packet'}</strong>
          <small>{running ? defended ? `Defense gate stopped ${attack.toLowerCase()} before inference.` : `${attack} was not stopped; improve defenses and run again.` : `Matching control: ${attack === 'Adversarial prompt' ? 'input guardrails' : attack === 'Poisoned artifact' ? 'artifact signing' : 'rate limiting'}`}</small>
        </div>
      </div>
      <PacketLog entries={running ? [
        `ingress · ${attack.toLowerCase()} received`,
        `control · ${attack === 'Adversarial prompt' ? guardrails ? 'guardrail policy matched' : 'guardrail disabled' : attack === 'Poisoned artifact' ? signing ? 'signature verification failed' : 'signature check disabled' : rateLimit ? 'quota exceeded · throttle' : 'rate limiter disabled'}`,
        defended ? 'gateway · packet rejected · model protected' : 'model endpoint · packet allowed through',
      ] : ['Ingress gateway · listening', 'Guardrails · validating before model inference']} />
      <div className="security-chain">{['Validate', 'Verify', 'Throttle'].map((step, index) =>
        <span className={(index === 0 && guardrails) || (index === 1 && signing) || (index === 2 && rateLimit) ? 'chain-on' : ''} key={step}>{index === 0 ? '01' : index === 1 ? '02' : '03'} · {step}</span>)}</div>
    </SimCard>
  </div>;
}

function Governance() {
  const [bias, setBias] = useState(35);
  const [edge, setEdge] = useState(true);
  const [sync, setSync] = useState(false);
  const disparity = Math.round(bias * 0.62);
  const fairness = Math.max(50, 100 - disparity);
  const syncModel = () => setSync(value => !value);
  return <div className="sim-grid">
    <SimCard title="Fairness & explainability inspector">
      <RangeControl label="Training data imbalance" value={bias} min={0} max={100} unit="%" onChange={setBias} leftHint="Balanced" rightHint="Highly skewed" />
      <div className="fairness-chart"><div className="fairness-axis"><span>1.0</span><span>0.5</span><span>0</span></div><div className="fairness-bars">
        <div><span style={{ height: `${Math.max(14, 88 - disparity * 0.25)}%` }} /><strong>Group A</strong><small>{(0.9 - disparity / 300).toFixed(2)}</small></div>
        <div><span className="group-b-bar" style={{ height: `${Math.max(8, 84 - disparity * 0.65)}%` }} /><strong>Group B</strong><small>{(0.86 - disparity / 120).toFixed(2)}</small></div>
        </div><div className="fairness-insight"><Scale size={14} /><span>Outcome disparity</span><strong>{disparity} pts</strong></div></div>
      <div className="metric-grid"><Metric label="Parity score" value={`${fairness}%`} trend={bias > 55 ? 'Review fairness' : 'Closer to parity'} good={bias <= 55} /><Metric label="Explainability" value="SHAP" trend="Feature attribution enabled" good /></div>
      <div className="note-card"><Activity size={16} /><p>Changing training-data balance affects group prediction rates. Fairness metrics surface disparity; feature attribution helps teams explain which inputs influenced a prediction.</p></div>
    </SimCard>
    <SimCard title="Edge AI & federated learning">
      <Toggle label="Train at the edge" detail="Keep raw user data on local devices" checked={edge} onChange={value => { setEdge(value); setSync(false); }} />
      <div className="federated-network">
        {['Device A', 'Device B', 'Device C'].map((device, index) =>
          <div className={`edge-device ${edge ? 'edge-on' : ''}`} key={device}><Smartphone size={17} /><strong>{device}</strong><small>{edge ? `Local data ${index + 1}` : 'Cloud-connected data'}</small>
            <span className="local-data-lock"><LockKeyhole size={11} /> raw data stays local</span></div>)}
        <div className="edge-connectors"><span className={sync ? 'syncing' : ''}>↗</span><span className={sync ? 'syncing' : ''}>↑</span><span className={sync ? 'syncing' : ''}>↖</span></div>
        <div className={`federated-cloud ${sync ? 'cloud-synced' : ''}`}><Cloud size={19} /><strong>Cloud aggregator</strong><small>Global model v{sync ? '12' : '11'}</small></div>
      </div>
      <div className="federated-update"><span><Database size={14} /> Raw data</span><span className="update-arrow">≠</span><span><Activity size={14} /> Model updates</span><small>{edge ? 'Only model updates leave devices' : 'Edge data stays local when enabled'}</small></div>
      <div className="sim-actions"><ActionButton onClick={syncModel}>{sync ? 'Reset model sync' : 'Sync model updates'}</ActionButton>
        <StatusLine good={edge}>{edge ? 'Privacy-preserving federation enabled.' : 'Local training is paused.'}</StatusLine></div>
      <PacketPath stops={['Edge devices', 'Encrypted updates', 'Global model']} running={sync && edge} tone="green" />
    </SimCard>
  </div>;
}

export default function Unit5SecurityIAM() {
  return <UnitWorkspace number="05" title="Cloud Security, Governance & Ethics for AI"
    summary="Test identity controls, privacy protections, model defenses, fairness, and privacy-preserving edge learning."
    concepts={[
      { title: 'Identity & access management', description: 'Toggle least privilege, role validity, and MFA to see API requests pass or fail at an IAM gateway.', content: <IamGatekeeper /> },
      { title: 'Privacy, compliance & encryption', description: 'Sanitize PII, secure TLS traffic, and encrypt stored data while following a packet across the lifecycle.', content: <PrivacyFlow /> },
      { title: 'Securing cloud AI pipelines', description: 'Simulate adversarial prompts, poisoned artifacts, and request floods against guardrails, model signing, and rate limits.', content: <PipelineDefense /> },
      { title: 'Governance, ethics & emerging trends', description: 'Adjust training-data imbalance to inspect fairness and explainability, then sync federated model updates without moving raw data.', content: <Governance /> },
    ]} />;
}
