/**
 * Logic 节点组件（逻辑）
 * 蓝色主题，支持事件/条件/动作/流程控制
 */

import React, { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { useGameFlowStore } from '../../store';
import type { LogicNodeData, LogicType } from '../../types';

/** 逻辑类型配置 */
const logicConfig: Record<LogicType, { icon: string; label: string; color: string }> = {
  event: { icon: '⚡', label: '事件', color: '#3b82f6' },
  condition: { icon: '❓', label: '条件', color: '#8b5cf6' },
  action: { icon: '🎯', label: '动作', color: '#06b6d4' },
  flow_control: { icon: '🔄', label: '流程控制', color: '#6366f1' },
};

export const LogicNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as LogicNodeData;
  const updateNodeData = useGameFlowStore((s) => s.updateNodeData);
  const setSelectedNode = useGameFlowStore((s) => s.setSelectedNode);
  const addLogicPin = useGameFlowStore((s) => s.addLogicPin);
  const removeLogicPin = useGameFlowStore((s) => s.removeLogicPin);

  const config = logicConfig[nodeData.logicType] || logicConfig.event;

  return (
    <div
      className={`px-3 py-2 rounded-lg shadow-lg min-w-[200px] border-2 ${
        selected ? 'border-blue-400 shadow-blue-400/20' : 'border-blue-600/50'
      }`}
      style={{ background: '#0a1a2a' }}
      onClick={() => setSelectedNode(id)}
    >
      {/* 标题栏 */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{config.icon}</span>
        <input
          className="bg-transparent text-blue-300 font-bold text-sm outline-none flex-1 min-w-0"
          value={nodeData.label}
          onChange={(e) => updateNodeData(id, { label: e.target.value })}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {/* 逻辑类型选择 */}
      <div className="flex flex-wrap gap-1 mb-2">
        {(Object.keys(logicConfig) as LogicType[]).map((t) => (
          <button
            key={t}
            className={`text-xs px-2 py-0.5 rounded ${
              nodeData.logicType === t
                ? 'bg-blue-500/30 text-blue-300 border border-blue-400'
                : 'bg-blue-900/20 text-blue-300/50 border border-transparent hover:border-blue-600/30'
            }`}
            onClick={(e) => {
              e.stopPropagation();
              updateNodeData(id, { logicType: t });
            }}
          >
            {logicConfig[t].label}
          </button>
        ))}
      </div>

      {/* 逻辑描述 */}
      <textarea
        className="w-full bg-blue-900/20 text-blue-200 text-xs outline-none px-2 py-1 rounded border border-blue-700/30 resize-none placeholder:text-blue-200/30"
        rows={2}
        placeholder="描述逻辑..."
        value={nodeData.logicDesc}
        onChange={(e) => updateNodeData(id, { logicDesc: e.target.value })}
        onClick={(e) => e.stopPropagation()}
      />

      {/* 引脚列表 */}
      <div className="mt-2 space-y-1">
        {nodeData.pins.map((pin) => (
          <div key={pin.id} className="flex items-center gap-1 text-xs">
            <span className={`w-2 h-2 rounded-full ${pin.direction === 'input' ? 'bg-blue-400' : 'bg-cyan-400'}`} />
            <span className="text-blue-200/70 flex-1 truncate">{pin.name}</span>
            <span className="text-blue-300/40 font-mono text-[10px]">{pin.type}</span>
            <button
              className="text-red-400/60 hover:text-red-400 text-xs px-1"
              onClick={(e) => {
                e.stopPropagation();
                removeLogicPin(id, pin.id);
              }}
            >
              ×
            </button>
          </div>
        ))}
        <div className="flex gap-1">
          <button
            className="text-xs text-blue-400/70 hover:text-blue-400"
            onClick={(e) => { e.stopPropagation(); addLogicPin(id, 'input'); }}
          >
            + 输入
          </button>
          <button
            className="text-xs text-blue-400/70 hover:text-blue-400"
            onClick={(e) => { e.stopPropagation(); addLogicPin(id, 'output'); }}
          >
            + 输出
          </button>
        </div>
      </div>

      {/* 输入引脚 */}
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-blue-500 !w-2.5 !h-2.5 !border-2 !border-blue-300"
      />
      {/* 输出引脚 */}
      <Handle
        type="source"
        position={Position.Right}
        id="logic_out"
        className="!bg-cyan-500 !w-2.5 !h-2.5 !border-2 !border-cyan-300"
      />
    </div>
  );
});

LogicNode.displayName = 'LogicNode';
