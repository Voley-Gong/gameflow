/**
 * DataTable 节点组件（配置表）
 * 绿色主题，支持动态字段编辑
 */

import React, { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { useGameFlowStore } from '../../store';
import type { DataTableNodeData } from '../../types';

export const DataTableNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as DataTableNodeData;
  const updateNodeData = useGameFlowStore((s) => s.updateNodeData);
  const setSelectedNode = useGameFlowStore((s) => s.setSelectedNode);
  const addDataTableField = useGameFlowStore((s) => s.addDataTableField);
  const removeDataTableField = useGameFlowStore((s) => s.removeDataTableField);
  return (
    <div
      className={`px-3 py-2 rounded-lg shadow-lg min-w-[200px] border-2 ${
        selected ? 'border-green-400 shadow-green-400/20' : 'border-green-600/50'
      }`}
      style={{ background: '#0d2818' }}
      onClick={() => setSelectedNode(id)}
    >
      {/* 标题栏 */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">📋</span>
        <input
          className="bg-transparent text-green-300 font-bold text-sm outline-none flex-1 min-w-0"
          value={nodeData.label}
          onChange={(e) => updateNodeData(id, { label: e.target.value })}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {/* 描述 */}
      <input
        className="bg-transparent text-green-200/50 text-xs outline-none w-full mb-2 placeholder:text-green-200/30"
        placeholder="描述..."
        value={nodeData.description}
        onChange={(e) => updateNodeData(id, { description: e.target.value })}
        onClick={(e) => e.stopPropagation()}
      />

      {/* 字段列表 */}
      <div className="space-y-1">
        {nodeData.fields.map((field) => (
          <div key={field.id} className="flex items-center gap-1 text-xs">
            <span className="text-green-400 font-mono w-16 truncate" title={field.name}>
              {field.name || '(未命名)'}
            </span>
            <span className="text-green-300/60 font-mono w-12 truncate">
              {field.type}
            </span>
            <span className="text-green-200/40 flex-1 truncate">
              {field.default || field.constraint ? `= ${field.default || '?'} ${field.constraint ? `[${field.constraint}]` : ''}` : ''}
            </span>
            <button
              className="text-red-400/60 hover:text-red-400 text-xs px-1"
              onClick={(e) => {
                e.stopPropagation();
                removeDataTableField(id, field.id);
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* 添加字段按钮 */}
      <button
        className="mt-2 text-xs text-green-400/70 hover:text-green-400 flex items-center gap-1"
        onClick={(e) => {
          e.stopPropagation();
          addDataTableField(id);
        }}
      >
        <span>+ 添加字段</span>
      </button>

      {/* 输入引脚 */}
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-green-500 !w-2.5 !h-2.5 !border-2 !border-green-300"
      />
      {/* 输出引脚：数据引用 */}
      <Handle
        type="source"
        position={Position.Right}
        id="data_out"
        className="!bg-green-500 !w-2.5 !h-2.5 !border-2 !border-green-300"
      />
    </div>
  );
});

DataTableNode.displayName = 'DataTableNode';
