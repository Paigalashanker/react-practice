import { useState } from 'react';
import { Activity, ArrowDown, ArrowRight, BrainCircuit, CircleDot, Database, Eye, Filter, Gauge, Layers3, Play, RotateCcw, ShieldCheck, Waves, Zap } from 'lucide-react';
import { ActionButton, ChoiceGroup, Metric, PacketLog, RangeControl, SimCard, StatusLine, Toggle, UnitWorkspace } from '../cloud-explorer/components';
import ExplorerShell, { type ExplorerUnit } from '../explorers-hub/ExplorerShell';
import { ArchitectureCanvas, makeFlowEdges, makeFlowNodes } from '../explorers-hub/ArchitectureCanvas';
import './deep-learning.css';

function TensorLab() {
  const [dimension, setDimension] = useState(3);
  const [showValues, setShowValues] = useState(true);
  const values = Array.from({ length: dimension * dimension }, (_, index) => ((index * 7 + dimension * 3) % 17) / 10);
  return <div className="sim-grid">
    <SimCard title="Tensor shape & indexing">
      <RangeControl label="Tensor dimension" value={dimension} min={2} max={5} unit={` × ${dimension}`} onChange={setDimension} leftHint="2D matrix" rightHint="5D slice" />
      <Toggle label="Show tensor values" checked={showValues} onChange={setShowValues} detail="Inspect each addressable element" />
      <div className="tensor-stage"><div className="tensor-axes"><span>axis 0 ↓</span><span>axis 1 →</span></div>
        <div className="tensor-grid" style={{ gridTemplateColumns: `repeat(${dimension}, minmax(0, 1fr))` }}>
          {values.map((value, index) => <button className={`tensor-cell tensor-${index % 4}`} key={index} aria-label={`Tensor index ${Math.floor(index / dimension)}, ${index % dimension}: ${value.toFixed(1)}`}>
            {showValues ? value.toFixed(1) : `[${Math.floor(index / dimension)},${index % dimension}]`}
          </button>)}
        </div><div className="tensor-shape">float32 · shape ({dimension}, {dimension}) · {dimension * dimension} parameters</div>
      </div>
      <div className="tensor-types"><span>Scalar · rank 0</span><span>Vector · rank 1</span><span className="type-selected">Matrix · rank 2</span><span>Tensor · rank n</span></div>
    </SimCard>
    <SimCard title="Tensor inspector">
      <div className="metric-grid"><Metric label="Rank" value="2" /><Metric label="Shape" value={`${dimension}×${dimension}`} /><Metric label="Elements" value={dimension * dimension} /><Metric label="Data type" value="float32" /></div>
      <div className="tensor-expression"><code>X[i, j] = X[{dimension - 1}, {dimension - 1}]</code><strong>{values[values.length - 1]?.toFixed(1)}</strong></div>
      <div className="note-card"><Database size={16} /><p>A tensor is an n-dimensional array. Shape tells a framework how values are arranged; rank counts axes, and indexing selects values from a specific coordinate.</p></div>
    </SimCard>
  </div>;
}

function SvdLab() {
  const [rank, setRank] = useState(4);
  const [running, setRunning] = useState(false);
  const sourceRank = 12;
  const compression = Math.round((1 - rank / sourceRank) * 100);
  return <div className="sim-grid">
    <SimCard title="Low-rank approximation">
      <RangeControl label="Retained singular values (rank k)" value={rank} min={1} max={12} onChange={setRank} leftHint="More compression" rightHint="More detail" />
      <div className="svd-decomposition"><div className="svd-matrix"><span>U</span><div>{Array.from({ length: 12 }, (_, i) => <i className={i < rank ? 'singular-on' : ''} key={i} />)}</div><small>m × k</small></div>
        <span className="svd-times">×</span><div className="svd-values"><span>Σ</span>{Array.from({ length: 6 }, (_, i) => <i className={i < Math.ceil(rank / 2) ? 'singular-on' : ''} key={i} />)}<small>k × k</small></div>
        <span className="svd-times">×</span><div className="svd-matrix"><span>Vᵀ</span><div>{Array.from({ length: 12 }, (_, i) => <i className={i < rank ? 'singular-on' : ''} key={i} />)}</div><small>k × n</small></div>
      </div>
      <div className="svd-reconstruction"><span>Original weights</span><ArrowRight size={14} /><span className="svd-output">Compressed reconstruction</span></div>
      <ActionButton onClick={() => setRunning(value => !value)}>{running ? 'Reconstruct matrix' : 'Apply SVD compression'}</ActionButton>
    </SimCard>
    <SimCard title="Compression / retained information">
      <div className="metric-grid"><Metric label="Storage reduction" value={`${compression}%`} trend={compression > 50 ? 'Smaller model' : 'Near full precision'} good /><Metric label="Retained rank" value={`${rank} / ${sourceRank}`} /><Metric label="Approx. error" value={`${(100 - rank / sourceRank * 100).toFixed(0)}%`} trend={rank > 8 ? 'Low reconstruction loss' : 'More information lost'} good={rank > 8} /></div>
      <div className="svd-spectrum">{Array.from({ length: 12 }, (_, index) => <span className={index < rank ? 'singular-on' : ''} style={{ height: `${Math.max(7, 94 - index * 7)}%` }} key={index} />)}</div>
      <div className="chart-labels"><span>Largest singular value</span><span>Smallest</span></div>
      <StatusLine good={rank > 4}>{running ? `Matrix reconstructed with rank ${rank}.` : `Keep ${rank} of ${sourceRank} components to trade detail for compact storage.`}</StatusLine>
    </SimCard>
  </div>;
}

function GradientDescent() {
  const [rate, setRate] = useState(0.35);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const stable = rate <= 0.62;
  const progress = Math.min(92, step * (stable ? 7 : 2));
  const loss = stable ? Math.max(.08, 2.8 * Math.exp(-step / 7)) : Math.min(3.2, 1.1 + step * .14);
  const advance = () => { setRunning(value => !value); setStep(value => value + 1); };
  return <div className="sim-grid">
    <SimCard title="Learning rate and loss landscape">
      <RangeControl label="Learning rate η" value={rate} min={0.05} max={1} step={0.05} unit="" onChange={value => setRate(Number(value.toFixed(2)))} leftHint="Slow convergence" rightHint="Overshoot risk" />
      <div className="loss-landscape"><svg viewBox="0 0 360 150" role="img" aria-label="Gradient descent ball moving on a loss curve">
        <path d="M12 28 C65 35 80 128 176 129 C260 130 271 53 348 32" fill="none" stroke="#2563EB" strokeWidth="2" />
        <path d="M12 28 C65 35 80 128 176 129 C260 130 271 53 348 32 L348 145 L12 145Z" fill="rgba(37,99,235,.055)" />
        <line x1="176" y1="14" x2="176" y2="137" stroke="#E5E2DC" strokeDasharray="3 4" />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={14 + i * 19} cy={38 + i * 10} r="2" fill="#CBD5E1" />)}
        <circle cx={12 + progress * 3.5} cy={29 + Math.abs(progress - 46) * 1.7} r="7" fill={stable ? '#D97706' : '#DC2626'} stroke="white" strokeWidth="2" />
        <text x="177" y="12" textAnchor="middle" fill="#52525B" fontSize="9">minimum</text>
      </svg><div className="loss-axis"><span>Parameter θ</span><span>Loss J(θ)</span></div></div>
      <div className="sim-actions"><ActionButton onClick={advance}>{running ? 'Pause descent' : 'Take gradient step'}</ActionButton><button className="reset-button" onClick={() => { setStep(0); setRunning(false); }}><RotateCcw size={12} /> Reset</button></div>
    </SimCard>
    <SimCard title="Optimizer state">
      <div className="metric-grid"><Metric label="Iteration" value={step} /><Metric label="Current loss" value={loss.toFixed(3)} trend={stable ? 'Descending' : 'Diverging'} good={stable} /></div>
      <div className={`learning-rate-verdict ${stable ? 'rate-stable' : 'rate-unstable'}`}><Activity size={17} /><span><strong>{stable ? 'Stable updates' : 'Step size too large'}</strong><small>{stable ? 'Parameter approaches a local minimum.' : 'The ball overshoots; reduce η to converge.'}</small></span></div>
      <div className="note-card"><Gauge size={16} /><p>Gradient descent updates parameters opposite the loss gradient. The learning rate controls step size: too small is slow; too large can overshoot or diverge.</p></div>
    </SimCard>
  </div>;
}

function LossCurves() {
  const [capacity, setCapacity] = useState(5);
  const [regularization, setRegularization] = useState(35);
  const points = Array.from({ length: 22 }, (_, i) => {
    const train = 75 * Math.exp(-i / (2 + capacity)) + 12 + regularization * .08;
    const gap = Math.max(0, capacity - 4) * Math.max(0, i - 9) * 1.2 - regularization * .35;
    return { x: 8 + i * 16, train: 8 + train, validation: 9 + train + gap };
  });
  const line = (key: 'train' | 'validation') => points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point[key]}`).join(' ');
  const fit = capacity < 3 ? 'Underfitting' : capacity > 7 && regularization < 45 ? 'Overfitting' : 'Good fit';
  return <div className="sim-grid">
    <SimCard title="Training vs. validation loss">
      <RangeControl label="Model capacity" value={capacity} min={1} max={10} onChange={setCapacity} leftHint="Simple" rightHint="Complex" />
      <RangeControl label="Regularization" value={regularization} min={0} max={100} unit="%" onChange={setRegularization} leftHint="None" rightHint="Strong" />
      <div className="loss-chart"><svg viewBox="0 0 360 126" role="img" aria-label="Live training and validation loss curves">
        {[30, 60, 90].map(y => <line key={y} x1="8" x2="352" y1={y} y2={y} stroke="#E5E2DC" strokeDasharray="2 4" />)}
        <path d={line('train')} fill="none" stroke="#2563EB" strokeWidth="2" /><path d={line('validation')} fill="none" stroke="#D97706" strokeWidth="2" />
      </svg><div className="chart-legend"><span><i className="legend-blue" /> Training</span><span><i className="legend-amber" /> Validation</span><strong>{fit}</strong></div></div>
    </SimCard>
    <SimCard title="Fit diagnosis">
      <div className={`fit-badge fit-${fit.toLowerCase().replace(' ', '-')}`}><BrainCircuit size={19} /><span><strong>{fit}</strong><small>{fit === 'Underfitting' ? 'High bias · model misses patterns' : fit === 'Overfitting' ? 'High variance · memorizing training data' : 'Generalizes across unseen examples'}</small></span></div>
      <div className="metric-grid"><Metric label="Train loss" value={(1 + capacity * .1).toFixed(2)} /><Metric label="Validation gap" value={`${Math.max(1, (capacity - 4) * (100 - regularization) / 10).toFixed(1)}%`} trend={fit} good={fit === 'Good fit'} /></div>
      <div className="note-card"><Eye size={16} /><p>Underfitting means insufficient model capacity. Overfitting appears when training loss falls but validation loss rises. Regularization helps narrow the generalization gap.</p></div>
    </SimCard>
  </div>;
}

function MlpFlow() {
  const [stage, setStage] = useState(0);
  const labels = ['Input layer', 'Hidden layer', 'Output layer'];
  const nodes = makeFlowNodes([
    ['input', labels[0], 'features x₁…xₙ', 'source'],
    ['hidden', labels[1], 'weights · ReLU · activations', 'compute'],
    ['output', labels[2], 'prediction ŷ', 'output'],
  ]);
  const edges = makeFlowEdges(['input', 'hidden', 'output'], stage !== 0);
  return <div className="sim-grid">
    <SimCard title="Multilayer perceptron · forward / backward">
      <ArchitectureCanvas nodes={nodes} edges={edges} />
      <div className="mlp-stages">{['Forward pass', 'Loss', 'Backward pass', 'Update weights'].map((name, index) =>
        <button key={name} onClick={() => setStage(index + 1)} className={stage === index + 1 ? 'mlp-stage-active' : ''}><span>{stage > index + 1 ? '✓' : index + 1}</span>{name}</button>)}</div>
      <ActionButton onClick={() => setStage(value => value >= 4 ? 1 : value + 1)}>Advance learning step <ArrowRight size={13} /></ActionButton>
    </SimCard>
    <SimCard title="Activation & gradient trace">
      <div className="gradient-stack">{['Input x', 'z = Wx + b', 'a = ReLU(z)', 'Loss L(ŷ, y)'].map((item, index) =>
        <div key={item} className={stage > index ? 'gradient-active' : ''}><span>{index < stage ? '●' : '○'}</span><code>{item}</code>{index < 3 && <ArrowDown size={12} />}</div>)}</div>
      <PacketLog entries={stage ? [`${labels[Math.min(stage - 1, 2)]} · activation computed`, stage > 1 ? 'loss · prediction compared with target' : 'forward · propagate input to output', stage > 2 ? 'backprop · gradients flow to weights' : 'waiting for loss gradient', stage > 3 ? 'optimizer · weights updated' : 'weights unchanged'] : ['Ready · waiting for a forward pass', 'Click a layer to inspect its node, then advance the pass']} />
    </SimCard>
  </div>;
}

function Regularization() {
  const [dropout, setDropout] = useState(25);
  const [l1, setL1] = useState(30);
  const [l2, setL2] = useState(45);
  const alive = Math.round(12 * (1 - dropout / 100));
  return <div className="sim-grid">
    <SimCard title="Network pruning in training">
      <RangeControl label="Dropout rate" value={dropout} min={0} max={80} unit="%" onChange={setDropout} leftHint="No dropout" rightHint="Many activations dropped" />
      <div className="neuron-grid">{Array.from({ length: 12 }, (_, i) => <NeuronCell key={i} active={i < alive} index={i} />)}</div>
      <div className="metric-grid"><Metric label="Active neurons" value={`${alive} / 12`} /><Metric label="L1 sparsity" value={`${l1}%`} /><Metric label="L2 weight decay" value={`${l2}%`} /></div>
      <RangeControl label="L1 regularization λ₁" value={l1} min={0} max={100} unit="%" onChange={setL1} />
    </SimCard>
    <SimCard title="Regularization effects">
      <RangeControl label="L2 regularization λ₂" value={l2} min={0} max={100} unit="%" onChange={setL2} />
      <div className="weight-bars">{Array.from({ length: 8 }, (_, i) => <span key={i} style={{ height: `${Math.max(8, 92 - i * 7 - l2 * .38 - l1 * .25)}%` }} />)}</div>
      <div className="chart-labels"><span>Learned weight magnitude</span><span>Feature weights</span></div>
      <div className="note-card"><Filter size={16} /><p><strong>Dropout</strong> temporarily masks neurons. <strong>L1</strong> encourages sparse weights; <strong>L2</strong> shrinks large weights smoothly. All three reduce over-reliance on training examples.</p></div>
    </SimCard>
  </div>;
}

function NeuronCell({ active, index }: { active: boolean; index: number }) {
  return <span className={`neuron ${active ? 'neuron-on' : 'neuron-off'}`} style={{ transitionDelay: `${index * 20}ms` }}><CircleDot size={13} /></span>;
}

function OptimizerRace() {
  const [algorithm, setAlgorithm] = useState('Adam');
  const [iterations, setIterations] = useState(0);
  const algorithms = ['SGD', 'Momentum', 'RMSProp', 'Adam'];
  const values: Record<string, number[]> = {
    SGD: [36, 55, 32, 63, 41, 52, 28, 44],
    Momentum: [74, 60, 49, 37, 27, 21, 17, 14],
    RMSProp: [68, 51, 36, 28, 20, 15, 12, 9],
    Adam: [81, 57, 34, 24, 15, 10, 7, 5],
  };
  return <div className="sim-grid">
    <SimCard title="Optimizer convergence race">
      <ChoiceGroup value={algorithm} options={algorithms} onChange={setAlgorithm} label="Optimizer" />
      <div className="optimizer-chart"><div className="optimizer-axis"><span>High loss</span><span>Low</span></div>
        <div className="optimizer-tracks">{algorithms.map(name => <button onClick={() => setAlgorithm(name)} key={name} className={algorithm === name ? 'optimizer-selected' : ''}>
          <strong>{name}</strong><svg viewBox="0 0 200 48" role="img" aria-label={`${name} loss trajectory`}>
            <path d={values[name].map((v, i) => `${i ? 'L' : 'M'}${i * 28},${44 - v * .42}`).join(' ')} fill="none" stroke={name === algorithm ? '#D97706' : '#64748B'} strokeWidth={name === algorithm ? 2 : 1.4} />
          </svg><small>{name === algorithm ? `epoch ${iterations}` : 'select to inspect'}</small>
        </button>)}</div>
      </div>
      <ActionButton onClick={() => setIterations(value => value + 5)}>Run 5 epochs <Play size={12} /></ActionButton>
    </SimCard>
    <SimCard title={`${algorithm} update rule`}>
      <div className="optimizer-equation"><code>{algorithm === 'SGD' ? 'θ ← θ − η∇L' : algorithm === 'Momentum' ? 'v ← βv + ∇L; θ ← θ − ηv' : algorithm === 'RMSProp' ? 's ← ρs + (1−ρ)g²; θ ← θ − ηg/√s' : 'm̂, v̂ ← bias-corrected moments; θ ← θ − ηm̂/(√v̂+ε)'}</code></div>
      <div className="metric-grid"><Metric label="Epochs simulated" value={iterations} /><Metric label="Current optimizer" value={algorithm} /></div>
      <div className="note-card"><Zap size={16} /><p>Momentum smooths noisy directions. RMSProp adapts rates per parameter. Adam combines moment estimates and adaptive scaling; compare convergence paths instead of assuming one optimizer always wins.</p></div>
    </SimCard>
  </div>;
}

function CnnKernel() {
  const [row, setRow] = useState(1);
  const [column, setColumn] = useState(1);
  const [pool, setPool] = useState('Max pooling');
  const [skip, setSkip] = useState(true);
  const [run, setRun] = useState(false);
  return <div className="sim-grid">
    <SimCard title="6 × 6 convolution window">
      <div className="cnn-controls"><label>Kernel row <input type="range" min="0" max="3" value={row} onChange={event => setRow(Number(event.target.value))} /></label><label>Kernel column <input type="range" min="0" max="3" value={column} onChange={event => setColumn(Number(event.target.value))} /></label></div>
      <div className="cnn-matrix">{Array.from({ length: 36 }, (_, i) => {
        const r = Math.floor(i / 6), c = i % 6;
        const inside = r >= row && r < row + 3 && c >= column && c < column + 3;
        return <button className={`cnn-pixel ${inside ? 'kernel-covered' : ''} ${run && inside ? 'kernel-computed' : ''}`} key={i} onClick={() => { setRow(Math.min(3, r)); setColumn(Math.min(3, c)); }}>{(i * 7 + 4) % 10}</button>;
      })}</div>
      <div className="cnn-controls"><ChoiceGroup value={pool} options={['Max pooling', 'Average pooling']} onChange={setPool} label="Pooling operation" /><Toggle label="ResNet skip connection" checked={skip} onChange={setSkip} detail="Add identity shortcut around convolution block" /></div>
      <div className="pool-output"><span>3 × 3 kernel</span><ArrowRight size={13} /><span>{pool} → feature map</span></div>
      <ActionButton onClick={() => setRun(value => !value)}>{run ? 'Clear convolution' : 'Slide kernel & convolve'}</ActionButton>
    </SimCard>
    <SimCard title="Residual block">
      <div className="residual-diagram"><div className="residual-main"><span>Input x</span><ArrowRight size={13} /><span>Conv → ReLU → Conv</span><ArrowRight size={13} /><span>F(x)</span></div>
        <div className={`residual-skip ${skip ? 'skip-enabled' : ''}`}>↗ identity shortcut: x ↘</div>
        <div className="residual-sum">F(x) + x <ArrowRight size={13} /> Output</div>
      </div>
      <div className="metric-grid"><Metric label="Kernel position" value={`${row + 1}, ${column + 1}`} /><Metric label="Pool mode" value={pool.replace(' pooling', '')} /><Metric label="Shortcut" value={skip ? 'Active' : 'Off'} trend={skip ? 'Gradient highway' : 'Plain stack'} good={skip} /></div>
      <div className="note-card"><Layers3 size={16} /><p>Convolution learns local spatial features as a kernel slides over the input. Pooling downsamples feature maps. A residual skip lets information and gradients bypass a deep block.</p></div>
    </SimCard>
  </div>;
}

function RnnGradient() {
  const [sequence, setSequence] = useState(7);
  const retained = Math.pow(.72, sequence - 1);
  return <div className="sim-grid">
    <SimCard title="Unfold recurrent network through time">
      <RangeControl label="Sequence length" value={sequence} min={2} max={12} unit=" steps" onChange={setSequence} leftHint="Short context" rightHint="Long context" />
      <div className="rnn-unfold">{Array.from({ length: sequence }, (_, index) => <div className="rnn-cell" key={index}><span>h{index}</span><small>x{index}</small>{index < sequence - 1 && <ArrowRight size={13} />}</div>)}</div>
      <div className="gradient-chain">{Array.from({ length: sequence }, (_, index) => <span style={{ opacity: Math.max(.16, Math.pow(.72, index)) }} key={index}>{Math.max(.01, Math.pow(.72, index)).toFixed(2)}</span>)}</div>
      <div className="metric-grid"><Metric label="Early-step gradient" value={`${(retained * 100).toFixed(1)}%`} trend={sequence > 8 ? 'Vanishing gradient' : 'Signal retained'} good={sequence <= 8} /></div>
    </SimCard>
    <SimCard title="Long-range dependency">
      <div className={`gradient-gauge ${sequence > 8 ? 'gradient-low' : ''}`}><span style={{ width: `${retained * 100}%` }} /><strong>{(retained * 100).toFixed(0)}%</strong></div>
      <div className="note-card"><Waves size={16} /><p>In a plain RNN, repeated Jacobian multiplication can shrink gradients across long sequences. Early tokens then have little influence on learning later outputs.</p></div>
      <StatusLine good={sequence <= 8}>{sequence > 8 ? 'Long sequence: early-step learning signal is weak.' : 'Shorter sequence retains a stronger gradient signal.'}</StatusLine>
    </SimCard>
  </div>;
}

function GateHighway() {
  const [cell, setCell] = useState(68);
  const [input, setInput] = useState(42);
  const [variant, setVariant] = useState('LSTM');
  const carry = Math.round(cell * (1 - input / 100));
  return <div className="sim-grid">
    <SimCard title="Gate the information highway">
      <ChoiceGroup value={variant} options={['LSTM', 'GRU']} onChange={setVariant} label="Recurrent cell" />
      <RangeControl label="Forget / update gate" value={cell} min={0} max={100} unit="%" onChange={setCell} leftHint="Forget history" rightHint="Keep memory" />
      <RangeControl label="Input gate" value={input} min={0} max={100} unit="%" onChange={setInput} leftHint="Ignore new input" rightHint="Write new signal" />
      <div className="gate-highway"><div className="gate-stream"><span>previous memory cₜ₋₁</span><div className="gate-valve"><i style={{ height: `${cell}%` }} /></div><strong>{carry}% carried</strong></div>
        <div className="input-stream"><span>current input xₜ</span><div className="gate-valve"><i style={{ height: `${input}%` }} /></div><strong>{input}% written</strong></div>
        <div className="memory-output">updated memory cₜ</div></div>
    </SimCard>
    <SimCard title={`${variant} gate mechanics`}>
      <div className="gate-list">{(variant === 'LSTM' ? ['Forget gate fₜ', 'Input gate iₜ', 'Output gate oₜ', 'Cell state cₜ'] : ['Update gate zₜ', 'Reset gate rₜ', 'Candidate state h̃ₜ']).map((gate, index) =>
        <div key={gate} className={`gate-row ${index < 2 ? 'gate-row-active' : ''}`}><span>{index + 1}</span><strong>{gate}</strong><div><i style={{ width: `${index === 0 ? cell : index === 1 ? input : 72}%` }} /></div><small>{index === 0 ? `${cell}%` : index === 1 ? `${input}%` : 'learned'}</small></div>)}</div>
      <div className="note-card"><ShieldCheck size={16} /><p>{variant} gates learn what to forget, write, and expose. Their additive memory pathways help preserve useful signals over long sequences compared with a plain recurrent cell.</p></div>
    </SimCard>
  </div>;
}

const deepUnits: ExplorerUnit[] = [
  { title: 'Tensors, compression & optimization', content: <UnitWorkspace number="01" title="Mathematical Foundations" summary="Explore tensor representation, low-rank weight compression, and parameter optimization." concepts={[
    { title: 'Tensor shape & indexing', description: 'Change dimensions, inspect values, and see tensor rank and shape update live.', content: <TensorLab /> },
    { title: 'SVD compression', description: 'Adjust retained singular values and compare storage reduction with reconstruction error.', content: <SvdLab /> },
    { title: 'Gradient descent', description: 'Tune the learning rate and step a parameter across a live loss landscape.', content: <GradientDescent /> },
  ]} /> },
  { title: 'Learning behavior & MLPs', content: <UnitWorkspace number="02" title="Neural Network Learning" summary="Read generalization from loss curves and follow activations and gradients through a multilayer perceptron." concepts={[
    { title: 'Overfitting & underfitting', description: 'Adjust model capacity and regularization to reshape training and validation loss curves.', content: <LossCurves /> },
    { title: 'MLP forward & backward pass', description: 'Inspect draggable input, hidden, and output nodes while advancing activations, loss, and backpropagation.', content: <MlpFlow /> },
  ]} /> },
  { title: 'Regularization & optimizers', content: <UnitWorkspace number="03" title="Generalization & Optimization" summary="See network pruning and compare optimizers on the same convergence landscape." concepts={[
    { title: 'Dropout, L1 & L2 regularization', description: 'Change dropout and regularization strengths to see active neurons and weight magnitudes respond.', content: <Regularization /> },
    { title: 'SGD, Momentum, RMSProp & Adam', description: 'Select an optimizer and run epochs to compare its loss trajectory and parameter update rule.', content: <OptimizerRace /> },
  ]} /> },
  { title: 'Convolutional networks', content: <UnitWorkspace number="04" title="Computer Vision Architectures" summary="Move a convolution window, inspect pooling, and toggle a residual connection." concepts={[
    { title: 'CNN kernel & pooling', description: 'Slide a 3×3 kernel over a 6×6 input and compare max pooling with average pooling.', content: <CnnKernel /> },
    { title: 'ResNet skip connection', description: 'Enable or bypass the identity shortcut to see how residual blocks create a gradient highway.', content: <CnnKernel /> },
  ]} /> },
  { title: 'Sequence models', content: <UnitWorkspace number="05" title="Recurrent Neural Networks" summary="Inspect vanishing gradients in unfolded sequences and tune LSTM / GRU gate behavior." concepts={[
    { title: 'RNN vanishing gradients', description: 'Increase sequence length to inspect how much gradient signal reaches early recurrent steps.', content: <RnnGradient /> },
    { title: 'LSTM & GRU gate highway', description: 'Tune memory and input gates to control information flow through LSTM and GRU cells.', content: <GateHighway /> },
  ]} /> },
];

export default function DeepLearningExplorer() {
  return <ExplorerShell subject="Deep Learning" route="/deep-learning-explorer" units={deepUnits} />;
}
