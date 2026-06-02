/**
 * IR 导出工具
 * 将节点和连线转换为 AI 可理解的中间表示（IR）
 */

import YAML from 'yaml';
import type {
  GameFlowNode,
  GameFlowEdge,
  ProjectConfig,
  IRNode,
  IREdge,
  IRProject,
  DataTableNodeData,
  AssetNodeData,
  LogicNodeData,
  SystemNodeData,
} from '../types';

/** 导出为 IR 结构 */
export function exportToIR(
  nodes: GameFlowNode[],
  edges: GameFlowEdge[],
  config: ProjectConfig
): IRProject {
  const irNodes: IRNode[] = nodes.map((node) => {
    const base = {
      id: node.id,
      type: node.type,
      label: (node.data as { label?: string }).label || '',
      description: (node.data as { description?: string }).description || '',
    };

    switch (node.type) {
      case 'dataTable': {
        const data = node.data as DataTableNodeData;
        return {
          ...base,
          fields: data.fields.map((f) => ({
            name: f.name,
            type: f.type,
            default: f.default || undefined,
            constraint: f.constraint || undefined,
          })),
        };
      }
      case 'asset': {
        const data = node.data as AssetNodeData;
        return {
          ...base,
          assetType: data.assetType,
          assetPath: data.assetPath,
        };
      }
      case 'logic': {
        const data = node.data as LogicNodeData;
        return {
          ...base,
          logicType: data.logicType,
          logicDesc: data.logicDesc,
          pins: data.pins,
        };
      }
      case 'system': {
        const data = node.data as SystemNodeData;
        return {
          ...base,
          subsystemName: data.subsystemName,
          interfaces: data.interfaces,
        };
      }
      default:
        return base;
    }
  });

  const irEdges: IREdge[] = edges.map((edge) => ({
    from: edge.source,
    to: edge.target,
    type: edge.type,
    label: edge.label,
  }));

  return {
    project: {
      name: config.name,
      version: config.version,
      description: config.description,
    },
    nodes: irNodes,
    edges: irEdges,
  };
}

/** 生成 AI Prompt */
export function generateAIPrompt(ir: IRProject): string {
  const yamlStr = YAML.stringify(ir);
  return `你是一个游戏开发代码生成 AI。请根据以下 GameFlow 蓝图描述，生成完整的游戏代码实现。

## 项目信息
- 项目名称: ${ir.project.name}
- 版本: ${ir.project.version}
- 描述: ${ir.project.description}

## 蓝图定义 (YAML)

${yamlStr}

## 要求

1. 根据每个节点的类型和数据，生成对应的代码实现：
   - DataTable: 生成数据类/结构体定义
   - Asset: 生成资源加载和管理代码
   - Logic: 生成游戏逻辑代码（事件处理、条件判断、动作执行）
   - System: 生成系统类，包含所有公开接口的实现

2. 根据连线关系（edges），建立节点之间的调用和依赖关系：
   - data_flow: 数据传递
   - dependency: 依赖关系
   - reference: 引用关系
   - event_trigger: 事件触发

3. 生成一个完整的、可运行的项目结构

4. 使用清晰的代码注释说明每个部分的用途

请生成代码：
`;
}
