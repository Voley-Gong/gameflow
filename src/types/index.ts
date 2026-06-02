/**
 * GameFlow 类型定义
 * 定义所有节点、连线、项目的 TypeScript 类型
 */

/* ========== 节点相关类型 ========== */

/** DataTable 字段定义 */
export interface DataTableField {
  id: string;
  name: string;
  type: string;
  default: string;
  constraint: string;
}

/** DataTable 节点数据 */
export interface DataTableNodeData {
  label: string;
  description: string;
  fields: DataTableField[];
}

/** Asset 资源类型 */
export type AssetType = 'model' | 'texture' | 'audio' | 'animation' | 'ui';

/** Asset 节点数据 */
export interface AssetNodeData {
  label: string;
  description: string;
  assetType: AssetType;
  assetPath: string;
}

/** Logic 节点子类型 */
export type LogicType = 'event' | 'condition' | 'action' | 'flow_control';

/** Logic 引脚定义 */
export interface LogicPin {
  id: string;
  name: string;
  direction: 'input' | 'output';
  type: 'exec' | 'data';
}

/** Logic 节点数据 */
export interface LogicNodeData {
  label: string;
  description: string;
  logicType: LogicType;
  logicDesc: string;
  pins: LogicPin[];
}

/** System 接口定义 */
export interface SystemInterface {
  id: string;
  name: string;
  params: string;
  returnType: string;
}

/** System 节点数据 */
export interface SystemNodeData {
  label: string;
  description: string;
  subsystemName: string;
  interfaces: SystemInterface[];
}

/** 联合节点数据类型 */
export type GameFlowNodeData =
  | DataTableNodeData
  | AssetNodeData
  | LogicNodeData
  | SystemNodeData;

/** 节点类型枚举 */
export type NodeCategory = 'dataTable' | 'asset' | 'logic' | 'system';

/** 带分类的 GameFlow 节点 */
export interface GameFlowNode {
  id: string;
  type: NodeCategory;
  position: { x: number; y: number };
  data: GameFlowNodeData;
}

/* ========== 连线相关类型 ========== */

/** 连线类型 */
export type EdgeType = 'data_flow' | 'dependency' | 'reference' | 'event_trigger';

/** GameFlow 连线 */
export interface GameFlowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  type: EdgeType;
  label?: string;
}

/* ========== 项目类型 ========== */

/** 项目配置 */
export interface ProjectConfig {
  name: string;
  version: string;
  description: string;
}

/** 完整项目 */
export interface GameFlowProject {
  project: ProjectConfig;
  nodes: GameFlowNode[];
  edges: GameFlowEdge[];
}

/* ========== UI 状态类型 ========== */

/** 侧边栏 Tab */
export type SidebarTab = 'nodes' | 'properties' | 'outline';

/** 历史记录条目 */
export interface HistoryEntry {
  nodes: GameFlowNode[];
  edges: GameFlowEdge[];
}

/* ========== IR 导出类型 ========== */

/** IR 节点导出格式 */
export interface IRNode {
  id: string;
  type: string;
  label: string;
  description?: string;
  fields?: Array<{
    name: string;
    type: string;
    default?: string;
    constraint?: string;
  }>;
  assetType?: string;
  assetPath?: string;
  logicType?: string;
  logicDesc?: string;
  pins?: LogicPin[];
  subsystemName?: string;
  interfaces?: SystemInterface[];
}

/** IR 连线导出格式 */
export interface IREdge {
  from: string;
  to: string;
  type: string;
  label?: string;
}

/** IR 完整导出 */
export interface IRProject {
  project: {
    name: string;
    version: string;
    description: string;
  };
  nodes: IRNode[];
  edges: IREdge[];
}
