/**
 * System 节点组件（系统）
 * 紫色主题，子系统名称和公开接口列表
 */

import React, { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { useGameFlowStore } from '../../store';
import type { SystemNodeData } from '../../types';

export const SystemNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as SystemNodeData;
  const updateNodeData = useGameFlowStore((s) => s.updateNodeData);
  const setSelectedNode = useGameFlowStore((s) => s.setSelectedNode);
  const addSystemInterface = useGameFlowStore((s) => s.addSystemInterface);
  const removeSystemInterface = useGameFlowStore((s) => s.removeSystemInterface);
  const updateSystemInterface = useGameFlowStore((s) => s.updateSystemInterface);

  return (
    <div
      className={`px-3 py-2 rounded-lg shadow-lg min-w-[220px] border-2 ${
        selected ? 'border-purple-400 shadow-purple-400/20' : 'border-purple-600/50'
      }`}
      style={{ background: '#1a0a2a' }}
      onClick={() => setSelectedNode(id)}
    >
      {/* 标题栏 */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">🏗️</span>
        <input
          className="bg-transparent text-purple-300 font-bold text-sm outline-none flex-1 min-w-0"
          value={nodeData.label}
          onChange={(e) => updateNodeData(id, { label: e.target.value })}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {/* 子系统名称 */}
      <div className="flex items-center gap-1 text-xs mb-2">
        <span className="text-purple-400/60">子系统:</span>
        <input
          className="bg-purple-900/20 text-purple-200 text-xs outline-none flex-1 px-1 py-0.5 rounded border border-purple-700/30"
          placeholder="SubsystemName"
          value={nodeData.subsystemName}
          onChange={(e) => updateNodeData(id, { subsystemName: e.target.value })}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {/* 接口列表 */}
      <div className="space-y-1">
        <div className="text-xs text-purple-400/60 mb-1">公开接口:</div>
        {nodeData.interfaces.map((iface) => (
          <div key={iface.id} className="flex items-center gap-1 text-xs">
            <input
              className="bg-purple-900/20 text-purple-200 text-xs outline-none w-16 px-1 py-0.5 rounded border border-purple-700/30"
              value={iface.name}
              placeholder="名称"
              onChange={(e) => updateSystemInterface(id, iface.id, { name: e.target.value })}
              onClick={(e) => e.stopPropagation()}
            />
            <input
              className="bg-purple-900/20 text-purple-200/60 text-xs outline-none flex-1 px-1 py-0.5 rounded border border-purple-700/30"
              value={iface.params}
              placeholder="参数"
              onChange={(e) => updateSystemInterface(id, iface.id, { params: e.target.value })}
              onClick={(e) => e.stopPropagation()}
            />
            <span className="text-purple-300/40 font-mono text-[10px] w-10 truncate">{iface.returnType}</span>
            <button
              className="text-red-400/60 hover:text-red-400 text-xs px-1"
              onClick={(e) => {
                e.stopPropagation();
                removeSystemInterface(id, iface.id);
              }}
            >
              ×
            </button>
          </div>
        ))}
        <button
          className="text-xs text-purple-400/70 hover:text-purple-400 mt-1"
          onClick={(e) => { e.stopPropagation(); addSystemInterface(id); }}
        >
          + 添加接口
        </button>
      </div>

      {/* 引脚 */}
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-purple-500 !w-2.5 !h-2.5 !border-2 !border-purple-300"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="system_out"
        className="!bg-purple-500 !w-2.5 !h-2.5 !border-2 !border-purple-300"
      />
    </div>
  );
});

SystemNode.displayName = 'SystemNode';
