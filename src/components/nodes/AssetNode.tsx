/**
 * Asset 节点组件（资源）
 * 橙色主题，资源类型选择和路径输入
 */

import React, { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { useGameFlowStore } from '../../store';
import type { AssetNodeData, AssetType } from '../../types';

/** 资源类型图标 */
const assetIcons: Record<AssetType, string> = {
  model: '🏗️',
  texture: '🖼️',
  audio: '🔊',
  animation: '🎬',
  ui: '🎨',
};

/** 资源类型标签 */
const assetLabels: Record<AssetType, string> = {
  model: '模型',
  texture: '贴图',
  audio: '音效',
  animation: '动画',
  ui: 'UI',
};

export const AssetNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as AssetNodeData;
  const updateNodeData = useGameFlowStore((s) => s.updateNodeData);
  const setSelectedNode = useGameFlowStore((s) => s.setSelectedNode);

  return (
    <div
      className={`px-3 py-2 rounded-lg shadow-lg min-w-[200px] border-2 ${
        selected ? 'border-orange-400 shadow-orange-400/20' : 'border-orange-600/50'
      }`}
      style={{ background: '#2a1a0a' }}
      onClick={() => setSelectedNode(id)}
    >
      {/* 标题栏 */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{assetIcons[nodeData.assetType]}</span>
        <input
          className="bg-transparent text-orange-300 font-bold text-sm outline-none flex-1 min-w-0"
          value={nodeData.label}
          onChange={(e) => updateNodeData(id, { label: e.target.value })}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {/* 资源类型选择 */}
      <div className="flex flex-wrap gap-1 mb-2">
        {(Object.keys(assetLabels) as AssetType[]).map((t) => (
          <button
            key={t}
            className={`text-xs px-2 py-0.5 rounded ${
              nodeData.assetType === t
                ? 'bg-orange-500/30 text-orange-300 border border-orange-400'
                : 'bg-orange-900/20 text-orange-300/50 border border-transparent hover:border-orange-600/30'
            }`}
            onClick={(e) => {
              e.stopPropagation();
              updateNodeData(id, { assetType: t });
            }}
          >
            {assetLabels[t]}
          </button>
        ))}
      </div>

      {/* 资源路径 */}
      <div className="flex items-center gap-1 text-xs">
        <span className="text-orange-400/60">路径:</span>
        <input
          className="bg-orange-900/20 text-orange-200 text-xs outline-none flex-1 px-1 py-0.5 rounded border border-orange-700/30"
          placeholder="assets/..."
          value={nodeData.assetPath}
          onChange={(e) => updateNodeData(id, { assetPath: e.target.value })}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {/* 引脚 */}
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-orange-500 !w-2.5 !h-2.5 !border-2 !border-orange-300"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="asset_out"
        className="!bg-orange-500 !w-2.5 !h-2.5 !border-2 !border-orange-300"
      />
    </div>
  );
});

AssetNode.displayName = 'AssetNode';
