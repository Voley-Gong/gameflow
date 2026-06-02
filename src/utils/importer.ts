/**
 * 项目导入工具
 * 从 JSON 文件导入项目数据
 */

import type { GameFlowNode, GameFlowEdge, ProjectConfig } from '../types';

interface ImportData {
  project?: ProjectConfig;
  nodes: GameFlowNode[];
  edges: GameFlowEdge[];
}

/** 从 JSON 解析导入数据 */
export function importFromJSON(json: string): ImportData {
  const data = JSON.parse(json);
  return {
    project: data.project || { name: 'MyGame', version: '1.0', description: '' },
    nodes: data.nodes || [],
    edges: data.edges || [],
  };
}
