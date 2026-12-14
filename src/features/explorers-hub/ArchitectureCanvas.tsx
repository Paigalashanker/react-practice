import { useCallback, useMemo, useState, type MouseEvent as ReactMouseEvent } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import { motion } from 'framer-motion';
import '@xyflow/react/dist/style.css';
import './explorers.css';

export type FlowNodeData = {
  label: string;
  detail?: string;
  kind?: 'source' | 'compute' | 'storage' | 'secure' | 'output';
};

function BlueprintNode({ data, selected }: NodeProps<Node<FlowNodeData>>) {
  return (
    <>
      <Handle type="target" position={Position.Left} />
      <motion.div className={`blueprint-node node-${data.kind ?? 'compute'} ${selected ? 'node-selected' : ''}`}
        whileTap={{ scale: .97 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
        <span className="node-status-mark" />
        <strong>{data.label}</strong>
        {data.detail && <small>{data.detail}</small>}
      </motion.div>
      <Handle type="source" position={Position.Right} />
    </>
  );
}

const nodeTypes = { blueprint: BlueprintNode };

export function ArchitectureCanvas({ nodes: initialNodes, edges: initialEdges, onInspect }: {
  nodes: Node<FlowNodeData>[];
  edges: Edge[];
  onInspect?: (label: string) => void;
}) {
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);
  const [selected, setSelected] = useState('');
  const onNodeClick = useCallback((_: ReactMouseEvent, node: Node<FlowNodeData>) => {
    setSelected(node.id);
    onInspect?.(node.data.label);
  }, [onInspect]);
  const memoizedNodeTypes = useMemo(() => nodeTypes, []);

  return (
    <div className="architecture-canvas">
      <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        nodeTypes={memoizedNodeTypes} onNodeClick={onNodeClick} fitView fitViewOptions={{ padding: .2 }}
        minZoom={.45} maxZoom={1.6} nodesConnectable={false} elementsSelectable>
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#E4E2DD" />
        <Controls showInteractive={false} />
      </ReactFlow>
      {selected && <div className="canvas-inspector">Selected node <strong>{nodes.find(node => node.id === selected)?.data.label}</strong></div>}
    </div>
  );
}

export function makeFlowNodes(items: Array<[string, string, string, FlowNodeData['kind']?]>): Node<FlowNodeData>[] {
  return items.map(([id, label, detail, kind], index) => ({
    id,
    type: 'blueprint',
    position: { x: 25 + index * 190, y: index % 2 ? 110 : 35 },
    data: { label, detail, kind },
  }));
}

export function makeFlowEdges(ids: string[], animated = true): Edge[] {
  return ids.slice(0, -1).map((id, index) => ({
    id: `${id}-${ids[index + 1]}`,
    source: id,
    target: ids[index + 1],
    animated,
    type: 'smoothstep',
    style: { stroke: '#2563EB', strokeWidth: 1.6 },
  }));
}
