/**
 * 画布区域独立组件
 * 性能优化：将画布从 App 中拆分，避免侧边栏操作触发画布重渲染
 */

import React, { useCallback, useMemo, useRef } from 'react';
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  useReactFlow,
  BackgroundVariant,
  type Connection,
  type Node,
  type Edge,
  type NodeTypes,
  type EdgeTypes,
} from 'reactflow';

import { DataTableNode, AssetNode, LogicNode, SystemNode } from './nodes';
import { CustomEdge } from './edges/CustomEdge';
import { useGameFlowStore } from '../store';
import { rpgBattleTemplate } from '../templates/rpgBattle';
import type { EdgeType } from '../types';

/** 自定义节点类型映射 — 模块级常量，React Flow 要求稳定引用 */
const nodeTypes: NodeTypes = {
  dataTable: DataTableNode,
  asset: AssetNode,
  logic: LogicNode,
  system: SystemNode,
};

/** 自定义连线类型映射 */
const edgeTypes: EdgeTypes = {
  custom: CustomEdge,
};

const CanvasArea: React.FC = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { fitView } = useReactFlow();

  /* ---- 只订阅画布需要的状态 ---- */
  const storeNodes = useGameFlowStore((s) => s.nodes);
  const storeEdges = useGameFlowStore((s) => s.edges);
  const addStoreEdge = useGameFlowStore((s) => s.addEdge);
  const setSelectedNode = useGameFlowStore((s) => s.setSelectedNode);
  const setSelectedEdge = useGameFlowStore((s) => s.setSelectedEdge);
  const updateNodePosition = useGameFlowStore((s) => s.updateNodePosition);
  const removeNode = useGameFlowStore((s) => s.removeNode);
  const loadProject = useGameFlowStore((s) => s.loadProject);

  /* ---- 转换为 React Flow 格式 ---- */
  const rfNodes: Node[] = useMemo(
    () =>
      storeNodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: n.data,
      })),
    [storeNodes]
  );

  const rfEdges: Edge[] = useMemo(
    () =>
      storeEdges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle,
        type: 'custom',
        data: { edgeType: e.type },
        animated: e.type === 'event_trigger',
      })),
    [storeEdges]
  );

  /* ---- 回调 ---- */
  const onConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) {
        addStoreEdge(
          connection.source,
          connection.target,
          'data_flow' as EdgeType,
          connection.sourceHandle ?? undefined,
          connection.targetHandle ?? undefined
        );
      }
    },
    [addStoreEdge]
  );

  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: Node) => {
      updateNodePosition(node.id, node.position);
    },
    [updateNodePosition]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, [setSelectedNode, setSelectedEdge]);

  /* ---- 首次加载示例模板 ---- */
  React.useEffect(() => {
    if (storeNodes.length === 0) {
      loadProject(rpgBattleTemplate.nodes, rpgBattleTemplate.edges, rpgBattleTemplate.project);
      setTimeout(() => fitView({ padding: 0.2 }), 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex-1" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        defaultEdgeOptions={{
          type: 'custom',
        }}
        connectionLineStyle={{ stroke: '#6366f1', strokeWidth: 2 }}
        snapToGrid
        snapGrid={[15, 15]}
        deleteKeyCode={null}
        style={{ background: '#0f1117' }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#2a2d3a" />
        <Controls
          showInteractive={false}
        />
        <MiniMap
          nodeColor={(node) => {
            switch (node.type) {
              case 'dataTable': return '#22c55e';
              case 'asset': return '#f97316';
              case 'logic': return '#3b82f6';
              case 'system': return '#a855f7';
              default: return '#666';
            }
          }}
          maskColor="rgba(0,0,0,0.7)"
        />
      </ReactFlow>
    </div>
  );
};

export default CanvasArea;
