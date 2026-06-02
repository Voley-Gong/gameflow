/**
 * 节点面板 — 拖拽添加节点
 */

import React from 'react';
import type { NodeCategory } from '../../types';
import { useGameFlowStore } from '../../store';

/** 节点类型配置 */
const nodeCategories: Array<{
  type: NodeCategory;
  icon: string;
  label: string;
  description: string;
  color: string;
}> = [
  { type: 'dataTable', icon: '📋', label: '配置表', description: 'DataTable — 定义游戏数据结构', color: '#22c55e' },
  { type: 'asset', icon: '🎨', label: '资源', description: 'Asset — 引用模型/贴图/音效等', color: '#f97316' },
  { type: 'logic', icon: '⚡', label: '逻辑', description: 'Logic — 事件/条件/动作/流程控制', color: '#3b82f6' },
  { type: 'system', icon: '🏗️', label: '系统', description: 'System — 游戏子系统及接口', color: '#a855f7' },
];

export const NodePanel: React.FC = () => {
  const addNode = useGameFlowStore((s) => s.addNode);

  return (
    <div className="p-3 space-y-2">
      <h3 className="text-sm font-semibold text-gray-300 mb-3">添加节点</h3>
      <p className="text-xs text-gray-500 mb-3">点击下方卡片添加节点到画布</p>
      {nodeCategories.map((cat) => (
        <button
          key={cat.type}
          className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-700/50 bg-gray-800/50 hover:bg-gray-700/50 transition-colors text-left"
          onClick={() => addNode(cat.type)}
        >
          <span
            className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
            style={{ background: `${cat.color}20`, border: `1px solid ${cat.color}40` }}
          >
            {cat.icon}
          </span>
          <div>
            <div className="text-sm font-medium" style={{ color: cat.color }}>{cat.label}</div>
            <div className="text-xs text-gray-500">{cat.description}</div>
          </div>
        </button>
      ))}
    </div>
  );
};
