/**
 * 大纲面板 — 显示所有节点的树状列表
 */

import React from 'react';
import { useGameFlowStore } from '../../store';

/** 节点类型图标 */
const typeIcons: Record<string, string> = {
  dataTable: '📋',
  asset: '🎨',
  logic: '⚡',
  system: '🏗️',
};

/** 节点类型颜色 */
const typeColors: Record<string, string> = {
  dataTable: '#22c55e',
  asset: '#f97316',
  logic: '#3b82f6',
  system: '#a855f7',
};

export const OutlinePanel: React.FC = () => {
  const nodes = useGameFlowStore((s) => s.nodes);
  const edges = useGameFlowStore((s) => s.edges);
  const selectedNodeId = useGameFlowStore((s) => s.selectedNodeId);
  const setSelectedNode = useGameFlowStore((s) => s.setSelectedNode);

  if (nodes.length === 0) {
    return (
      <div className="p-3 text-center text-gray-500 text-sm mt-10">
        <p className="text-3xl mb-2">📭</p>
        <p>暂无节点</p>
        <p className="text-xs mt-1">从节点面板添加节点</p>
      </div>
    );
  }

  return (
    <div className="p-3 space-y-1">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-300">大纲</h3>
        <span className="text-xs text-gray-500">{nodes.length} 节点 · {edges.length} 连线</span>
      </div>

      {/* 按类型分组 */}
      {['dataTable', 'asset', 'logic', 'system'].map((type) => {
        const typeNodes = nodes.filter((n) => n.type === type);
        if (typeNodes.length === 0) return null;

        return (
          <div key={type} className="mb-2">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs">{typeIcons[type]}</span>
              <span className="text-xs font-medium" style={{ color: typeColors[type] }}>
                {type === 'dataTable' ? '配置表' : type === 'asset' ? '资源' : type === 'logic' ? '逻辑' : '系统'}
              </span>
              <span className="text-xs text-gray-600">({typeNodes.length})</span>
            </div>
            {typeNodes.map((node) => {
              const label = (node.data as { label?: string }).label || node.id;
              const isSelected = selectedNodeId === node.id;
              return (
                <button
                  key={node.id}
                  className={`w-full text-left text-xs px-2 py-1.5 rounded ml-4 mb-0.5 transition-colors ${
                    isSelected
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-gray-300 border border-transparent'
                  }`}
                  onClick={() => setSelectedNode(node.id)}
                >
                  <span className="truncate block">{label}</span>
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
