/**
 * GameFlow Zustand Store
 * 管理所有节点、连线、项目配置和UI状态
 */

import { create } from 'zustand';
import {
  type GameFlowNode,
  type GameFlowEdge,
  type ProjectConfig,
  type SidebarTab,
  type HistoryEntry,
  type NodeCategory,
  type EdgeType,
  type DataTableField,
  type LogicPin,
  type SystemInterface,
  type GameFlowNodeData,
  type DataTableNodeData,
  type AssetNodeData,
  type LogicNodeData,
  type SystemNodeData,
} from '../types';

/** Store 状态接口 */
interface GameFlowState {
  /* ---- 项目配置 ---- */
  projectConfig: ProjectConfig;
  setProjectConfig: (config: Partial<ProjectConfig>) => void;

  /* ---- 节点管理 ---- */
  nodes: GameFlowNode[];
  addNode: (category: NodeCategory, position?: { x: number; y: number }) => string;
  updateNodeData: (id: string, data: Partial<GameFlowNodeData>) => void;
  updateNodePosition: (id: string, position: { x: number; y: number }) => void;
  removeNode: (id: string) => void;
  setNodes: (nodes: GameFlowNode[]) => void;

  /* ---- 连线管理 ---- */
  edges: GameFlowEdge[];
  addEdge: (source: string, target: string, type: EdgeType, sourceHandle?: string, targetHandle?: string) => void;
  removeEdge: (id: string) => void;
  updateEdgeType: (id: string, type: EdgeType) => void;
  setEdges: (edges: GameFlowEdge[]) => void;

  /* ---- 选中状态 ---- */
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  setSelectedNode: (id: string | null) => void;
  setSelectedEdge: (id: string | null) => void;

  /* ---- 侧边栏 ---- */
  sidebarTab: SidebarTab;
  setSidebarTab: (tab: SidebarTab) => void;

  /* ---- 历史记录（撤销/重做） ---- */
  history: HistoryEntry[];
  historyIndex: number;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  /* ---- DataTable 字段操作 ---- */
  addDataTableField: (nodeId: string) => void;
  removeDataTableField: (nodeId: string, fieldId: string) => void;
  updateDataTableField: (nodeId: string, fieldId: string, updates: Partial<DataTableField>) => void;

  /* ---- Logic 引脚操作 ---- */
  addLogicPin: (nodeId: string, direction: 'input' | 'output') => void;
  removeLogicPin: (nodeId: string, pinId: string) => void;
  updateLogicPin: (nodeId: string, pinId: string, updates: Partial<LogicPin>) => void;

  /* ---- System 接口操作 ---- */
  addSystemInterface: (nodeId: string) => void;
  removeSystemInterface: (nodeId: string, ifaceId: string) => void;
  updateSystemInterface: (nodeId: string, ifaceId: string, updates: Partial<SystemInterface>) => void;

  /* ---- 导入导出 ---- */
  loadProject: (nodes: GameFlowNode[], edges: GameFlowEdge[], config?: ProjectConfig) => void;
}

let nodeCounter = 0;

/** 生成唯一 ID */
function genId(prefix: string = 'node'): string {
  nodeCounter++;
  return `${prefix}_${Date.now()}_${nodeCounter}`;
}

/** 创建默认节点数据 */
function createDefaultData(category: NodeCategory): GameFlowNodeData {
  switch (category) {
    case 'dataTable':
      return {
        label: '新配置表',
        description: '',
        fields: [
          { id: genId('field'), name: 'id', type: 'int', default: '0', constraint: 'primary_key' },
        ],
      } as DataTableNodeData;
    case 'asset':
      return {
        label: '新资源',
        description: '',
        assetType: 'model',
        assetPath: '',
      } as AssetNodeData;
    case 'logic':
      return {
        label: '新逻辑',
        description: '',
        logicType: 'event',
        logicDesc: '',
        pins: [
          { id: genId('pin'), name: '输入', direction: 'input', type: 'exec' },
          { id: genId('pin'), name: '输出', direction: 'output', type: 'exec' },
        ],
      } as LogicNodeData;
    case 'system':
      return {
        label: '新系统',
        description: '',
        subsystemName: '',
        interfaces: [
          { id: genId('iface'), name: 'Init', params: '', returnType: 'void' },
        ],
      } as SystemNodeData;
  }
}

export const useGameFlowStore = create<GameFlowState>((set, get) => ({
  /* ---- 项目配置 ---- */
  projectConfig: {
    name: 'MyGame',
    version: '1.0',
    description: 'GameFlow 项目',
  },
  setProjectConfig: (config) =>
    set((state) => ({
      projectConfig: { ...state.projectConfig, ...config },
    })),

  /* ---- 节点管理 ---- */
  nodes: [],
  addNode: (category, position) => {
    const id = genId(category);
    const data = createDefaultData(category);
    const node: GameFlowNode = {
      id,
      type: category,
      position: position ?? {
        x: 100 + Math.random() * 400,
        y: 100 + Math.random() * 300,
      },
      data,
    };
    set((state) => ({ nodes: [...state.nodes, node] }));
    get().pushHistory();
    return id;
  },
  updateNodeData: (id, data) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } as GameFlowNodeData } : n
      ),
    })),
  updateNodePosition: (id, position) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, position } : n
      ),
    })),
  removeNode: (id) =>
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== id),
      edges: state.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    })),
  setNodes: (nodes) => set({ nodes }),

  /* ---- 连线管理 ---- */
  edges: [],
  addEdge: (source, target, type, sourceHandle, targetHandle) => {
    const id = `edge_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      edges: [...state.edges, { id, source, target, type, sourceHandle, targetHandle }],
    }));
    get().pushHistory();
  },
  removeEdge: (id) =>
    set((state) => ({
      edges: state.edges.filter((e) => e.id !== id),
      selectedEdgeId: state.selectedEdgeId === id ? null : state.selectedEdgeId,
    })),
  updateEdgeType: (id, type) =>
    set((state) => ({
      edges: state.edges.map((e) => (e.id === id ? { ...e, type } : e)),
    })),
  setEdges: (edges) => set({ edges }),

  /* ---- 选中状态 ---- */
  selectedNodeId: null,
  selectedEdgeId: null,
  setSelectedNode: (id) => set({ selectedNodeId: id, selectedEdgeId: null, sidebarTab: id ? 'properties' : 'nodes' }),
  setSelectedEdge: (id) => set({ selectedEdgeId: id, selectedNodeId: null }),

  /* ---- 侧边栏 ---- */
  sidebarTab: 'nodes',
  setSidebarTab: (tab) => set({ sidebarTab: tab }),

  /* ---- 历史记录 ---- */
  history: [],
  historyIndex: -1,
  pushHistory: () =>
    set((state) => {
      const entry: HistoryEntry = {
        nodes: JSON.parse(JSON.stringify(state.nodes)),
        edges: JSON.parse(JSON.stringify(state.edges)),
      };
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(entry);
      // 最多保留50步
      if (newHistory.length > 50) newHistory.shift();
      return { history: newHistory, historyIndex: newHistory.length - 1 };
    }),
  undo: () =>
    set((state) => {
      if (state.historyIndex <= 0) return state;
      const newIndex = state.historyIndex - 1;
      const entry = state.history[newIndex];
      return {
        nodes: JSON.parse(JSON.stringify(entry.nodes)),
        edges: JSON.parse(JSON.stringify(entry.edges)),
        historyIndex: newIndex,
      };
    }),
  redo: () =>
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state;
      const newIndex = state.historyIndex + 1;
      const entry = state.history[newIndex];
      return {
        nodes: JSON.parse(JSON.stringify(entry.nodes)),
        edges: JSON.parse(JSON.stringify(entry.edges)),
        historyIndex: newIndex,
      };
    }),
  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  /* ---- DataTable 字段操作 ---- */
  addDataTableField: (nodeId) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'dataTable') return n;
        const data = n.data as DataTableNodeData;
        return {
          ...n,
          data: {
            ...data,
            fields: [...data.fields, { id: genId('field'), name: '', type: 'string', default: '', constraint: '' }],
          },
        };
      }),
    })),
  removeDataTableField: (nodeId, fieldId) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'dataTable') return n;
        const data = n.data as DataTableNodeData;
        return {
          ...n,
          data: { ...data, fields: data.fields.filter((f) => f.id !== fieldId) },
        };
      }),
    })),
  updateDataTableField: (nodeId, fieldId, updates) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'dataTable') return n;
        const data = n.data as DataTableNodeData;
        return {
          ...n,
          data: {
            ...data,
            fields: data.fields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f)),
          },
        };
      }),
    })),

  /* ---- Logic 引脚操作 ---- */
  addLogicPin: (nodeId, direction) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'logic') return n;
        const data = n.data as LogicNodeData;
        return {
          ...n,
          data: {
            ...data,
            pins: [...data.pins, { id: genId('pin'), name: direction === 'input' ? '新输入' : '新输出', direction, type: 'exec' }],
          },
        };
      }),
    })),
  removeLogicPin: (nodeId, pinId) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'logic') return n;
        const data = n.data as LogicNodeData;
        return {
          ...n,
          data: { ...data, pins: data.pins.filter((p) => p.id !== pinId) },
        };
      }),
    })),
  updateLogicPin: (nodeId, pinId, updates) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'logic') return n;
        const data = n.data as LogicNodeData;
        return {
          ...n,
          data: {
            ...data,
            pins: data.pins.map((p) => (p.id === pinId ? { ...p, ...updates } : p)),
          },
        };
      }),
    })),

  /* ---- System 接口操作 ---- */
  addSystemInterface: (nodeId) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'system') return n;
        const data = n.data as SystemNodeData;
        return {
          ...n,
          data: {
            ...data,
            interfaces: [...data.interfaces, { id: genId('iface'), name: '', params: '', returnType: 'void' }],
          },
        };
      }),
    })),
  removeSystemInterface: (nodeId, ifaceId) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'system') return n;
        const data = n.data as SystemNodeData;
        return {
          ...n,
          data: { ...data, interfaces: data.interfaces.filter((i) => i.id !== ifaceId) },
        };
      }),
    })),
  updateSystemInterface: (nodeId, ifaceId, updates) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId || n.type !== 'system') return n;
        const data = n.data as SystemNodeData;
        return {
          ...n,
          data: {
            ...data,
            interfaces: data.interfaces.map((i) => (i.id === ifaceId ? { ...i, ...updates } : i)),
          },
        };
      }),
    })),

  /* ---- 导入 ---- */
  loadProject: (nodes, edges, config) =>
    set({
      nodes,
      edges,
      projectConfig: config ?? { name: 'MyGame', version: '1.0', description: '' },
      selectedNodeId: null,
      selectedEdgeId: null,
      history: [],
      historyIndex: -1,
    }),
}));
