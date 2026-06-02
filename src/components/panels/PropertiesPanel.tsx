/**
 * 属性面板 — 选中节点后编辑属性
 */

import React from 'react';
import { useGameFlowStore } from '../../store';
import type {
  DataTableNodeData,
  AssetNodeData,
  LogicNodeData,
  SystemNodeData,
  AssetType,
  LogicType,
} from '../../types';

/** 资源类型选项 */
const assetTypes: { value: AssetType; label: string }[] = [
  { value: 'model', label: '模型' },
  { value: 'texture', label: '贴图' },
  { value: 'audio', label: '音效' },
  { value: 'animation', label: '动画' },
  { value: 'ui', label: 'UI' },
];

/** 逻辑类型选项 */
const logicTypes: { value: LogicType; label: string }[] = [
  { value: 'event', label: '事件' },
  { value: 'condition', label: '条件' },
  { value: 'action', label: '动作' },
  { value: 'flow_control', label: '流程控制' },
];

export const PropertiesPanel: React.FC = () => {
  const selectedNodeId = useGameFlowStore((s) => s.selectedNodeId);
  // 性能优化：只订阅选中的节点，而非整个 nodes 数组
  // 拖拽其他节点不会触发此面板重渲染
  const selectedNode = useGameFlowStore(
    (s) => s.selectedNodeId ? s.nodes.find((n) => n.id === s.selectedNodeId) ?? null : null
  );
  const updateNodeData = useGameFlowStore((s) => s.updateNodeData);
  const removeNode = useGameFlowStore((s) => s.removeNode);
  const addDataTableField = useGameFlowStore((s) => s.addDataTableField);
  const removeDataTableField = useGameFlowStore((s) => s.removeDataTableField);
  const updateDataTableField = useGameFlowStore((s) => s.updateDataTableField);
  const addLogicPin = useGameFlowStore((s) => s.addLogicPin);
  const removeLogicPin = useGameFlowStore((s) => s.removeLogicPin);
  const updateLogicPin = useGameFlowStore((s) => s.updateLogicPin);
  const addSystemInterface = useGameFlowStore((s) => s.addSystemInterface);
  const removeSystemInterface = useGameFlowStore((s) => s.removeSystemInterface);
  const updateSystemInterface = useGameFlowStore((s) => s.updateSystemInterface);

  if (!selectedNodeId) {
    return (
      <div className="p-3 text-center text-gray-500 text-sm mt-10">
        <p className="text-3xl mb-2">👆</p>
        <p>点击节点查看属性</p>
      </div>
    );
  }

  // selectedNode 已经由 store selector 计算好，无需再次查找
  const node = selectedNode;
  if (!node) return null;

  /** 通用输入框组件 */
  const FieldInput = ({ label, value, onChange, placeholder }: {
    label: string; value: string; onChange: (v: string) => void; placeholder?: string;
  }) => (
    <div className="mb-3">
      <label className="text-xs text-gray-400 mb-1 block">{label}</label>
      <input
        className="w-full bg-gray-800 text-gray-200 text-sm px-2 py-1.5 rounded border border-gray-700 outline-none focus:border-indigo-500 transition-colors"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );

  /** 渲染 DataTable 属性 */
  const renderDataTable = (data: DataTableNodeData) => (
    <>
      <FieldInput label="名称" value={data.label} onChange={(v) => updateNodeData(node.id, { label: v })} />
      <FieldInput label="描述" value={data.description} onChange={(v) => updateNodeData(node.id, { description: v })} placeholder="描述这个配置表..." />
      <div className="mb-2">
        <label className="text-xs text-gray-400 mb-1 block">字段列表</label>
        {data.fields.map((field) => (
          <div key={field.id} className="bg-gray-800/50 rounded p-2 mb-2 border border-gray-700/50">
            <div className="grid grid-cols-2 gap-2 mb-1">
              <input
                className="bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded border border-gray-700 outline-none focus:border-green-500"
                placeholder="字段名"
                value={field.name}
                onChange={(e) => updateDataTableField(node.id, field.id, { name: e.target.value })}
              />
              <select
                className="bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded border border-gray-700 outline-none"
                value={field.type}
                onChange={(e) => updateDataTableField(node.id, field.id, { type: e.target.value })}
              >
                <option value="int">int</option>
                <option value="float">float</option>
                <option value="string">string</option>
                <option value="bool">bool</option>
                <option value="ref&lt;Asset&gt;">ref&lt;Asset&gt;</option>
                <option value="array">array</option>
                <option value="map">map</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                className="bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded border border-gray-700 outline-none"
                placeholder="默认值"
                value={field.default}
                onChange={(e) => updateDataTableField(node.id, field.id, { default: e.target.value })}
              />
              <input
                className="bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded border border-gray-700 outline-none"
                placeholder="约束"
                value={field.constraint}
                onChange={(e) => updateDataTableField(node.id, field.id, { constraint: e.target.value })}
              />
            </div>
            <button
              className="text-xs text-red-400/60 hover:text-red-400 mt-1"
              onClick={() => removeDataTableField(node.id, field.id)}
            >
              删除字段
            </button>
          </div>
        ))}
        <button
          className="text-xs text-green-400/70 hover:text-green-400"
          onClick={() => addDataTableField(node.id)}
        >
          + 添加字段
        </button>
      </div>
    </>
  );

  /** 渲染 Asset 属性 */
  const renderAsset = (data: AssetNodeData) => (
    <>
      <FieldInput label="名称" value={data.label} onChange={(v) => updateNodeData(node.id, { label: v })} />
      <FieldInput label="描述" value={data.description} onChange={(v) => updateNodeData(node.id, { description: v })} />
      <div className="mb-3">
        <label className="text-xs text-gray-400 mb-1 block">资源类型</label>
        <div className="flex flex-wrap gap-2">
          {assetTypes.map((t) => (
            <button
              key={t.value}
              className={`text-xs px-3 py-1 rounded-full border ${
                data.assetType === t.value
                  ? 'border-orange-400 bg-orange-500/20 text-orange-300'
                  : 'border-gray-600 text-gray-400 hover:border-gray-500'
              }`}
              onClick={() => updateNodeData(node.id, { assetType: t.value })}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <FieldInput label="资源路径" value={data.assetPath} onChange={(v) => updateNodeData(node.id, { assetPath: v })} placeholder="assets/models/..." />
    </>
  );

  /** 渲染 Logic 属性 */
  const renderLogic = (data: LogicNodeData) => (
    <>
      <FieldInput label="名称" value={data.label} onChange={(v) => updateNodeData(node.id, { label: v })} />
      <FieldInput label="描述" value={data.description} onChange={(v) => updateNodeData(node.id, { description: v })} />
      <div className="mb-3">
        <label className="text-xs text-gray-400 mb-1 block">逻辑类型</label>
        <div className="flex flex-wrap gap-2">
          {logicTypes.map((t) => (
            <button
              key={t.value}
              className={`text-xs px-3 py-1 rounded-full border ${
                data.logicType === t.value
                  ? 'border-blue-400 bg-blue-500/20 text-blue-300'
                  : 'border-gray-600 text-gray-400 hover:border-gray-500'
              }`}
              onClick={() => updateNodeData(node.id, { logicType: t.value })}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-3">
        <label className="text-xs text-gray-400 mb-1 block">逻辑描述</label>
        <textarea
          className="w-full bg-gray-800 text-gray-200 text-sm px-2 py-1.5 rounded border border-gray-700 outline-none focus:border-blue-500 resize-none"
          rows={3}
          value={data.logicDesc}
          onChange={(e) => updateNodeData(node.id, { logicDesc: e.target.value })}
          placeholder="描述这个逻辑节点的作用..."
        />
      </div>
      <div className="mb-2">
        <label className="text-xs text-gray-400 mb-1 block">引脚</label>
        {data.pins.map((pin) => (
          <div key={pin.id} className="flex items-center gap-1 mb-1">
            <span className={`text-xs px-1.5 py-0.5 rounded ${pin.direction === 'input' ? 'bg-blue-900/30 text-blue-300' : 'bg-cyan-900/30 text-cyan-300'}`}>
              {pin.direction === 'input' ? '入' : '出'}
            </span>
            <input
              className="bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded border border-gray-700 outline-none flex-1"
              value={pin.name}
              onChange={(e) => updateLogicPin(node.id, pin.id, { name: e.target.value })}
            />
            <select
              className="bg-gray-800 text-gray-200 text-xs px-1 py-1 rounded border border-gray-700 outline-none"
              value={pin.type}
              onChange={(e) => updateLogicPin(node.id, pin.id, { type: e.target.value as 'exec' | 'data' })}
            >
              <option value="exec">执行</option>
              <option value="data">数据</option>
            </select>
            <button className="text-red-400/60 hover:text-red-400 text-xs" onClick={() => removeLogicPin(node.id, pin.id)}>×</button>
          </div>
        ))}
        <div className="flex gap-2 mt-1">
          <button className="text-xs text-blue-400/70 hover:text-blue-400" onClick={() => addLogicPin(node.id, 'input')}>+ 输入引脚</button>
          <button className="text-xs text-cyan-400/70 hover:text-cyan-400" onClick={() => addLogicPin(node.id, 'output')}>+ 输出引脚</button>
        </div>
      </div>
    </>
  );

  /** 渲染 System 属性 */
  const renderSystem = (data: SystemNodeData) => (
    <>
      <FieldInput label="名称" value={data.label} onChange={(v) => updateNodeData(node.id, { label: v })} />
      <FieldInput label="描述" value={data.description} onChange={(v) => updateNodeData(node.id, { description: v })} />
      <FieldInput label="子系统名称" value={data.subsystemName} onChange={(v) => updateNodeData(node.id, { subsystemName: v })} placeholder="BattleSystem" />
      <div className="mb-2">
        <label className="text-xs text-gray-400 mb-1 block">公开接口</label>
        {data.interfaces.map((iface) => (
          <div key={iface.id} className="bg-gray-800/50 rounded p-2 mb-2 border border-gray-700/50">
            <div className="flex items-center gap-1 mb-1">
              <input
                className="bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded border border-gray-700 outline-none flex-1"
                placeholder="接口名"
                value={iface.name}
                onChange={(e) => updateSystemInterface(node.id, iface.id, { name: e.target.value })}
              />
              <input
                className="bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded border border-gray-700 outline-none w-16"
                placeholder="返回"
                value={iface.returnType}
                onChange={(e) => updateSystemInterface(node.id, iface.id, { returnType: e.target.value })}
              />
            </div>
            <input
              className="w-full bg-gray-800 text-gray-200 text-xs px-2 py-1 rounded border border-gray-700 outline-none"
              placeholder="参数（例: int hp, string name）"
              value={iface.params}
              onChange={(e) => updateSystemInterface(node.id, iface.id, { params: e.target.value })}
            />
            <button
              className="text-xs text-red-400/60 hover:text-red-400 mt-1"
              onClick={() => removeSystemInterface(node.id, iface.id)}
            >
              删除接口
            </button>
          </div>
        ))}
        <button
          className="text-xs text-purple-400/70 hover:text-purple-400"
          onClick={() => addSystemInterface(node.id)}
        >
          + 添加接口
        </button>
      </div>
    </>
  );

  /** 根据节点类型渲染 */
  const renderContent = () => {
    switch (node.type) {
      case 'dataTable':
        return renderDataTable(node.data as DataTableNodeData);
      case 'asset':
        return renderAsset(node.data as AssetNodeData);
      case 'logic':
        return renderLogic(node.data as LogicNodeData);
      case 'system':
        return renderSystem(node.data as SystemNodeData);
      default:
        return <div className="text-gray-500 text-sm">未知节点类型</div>;
    }
  };

  /** 节点类型颜色和图标 */
  const typeConfig: Record<string, { icon: string; color: string; label: string }> = {
    dataTable: { icon: '📋', color: '#22c55e', label: '配置表' },
    asset: { icon: '🎨', color: '#f97316', label: '资源' },
    logic: { icon: '⚡', color: '#3b82f6', label: '逻辑' },
    system: { icon: '🏗️', color: '#a855f7', label: '系统' },
  };
  const tc = typeConfig[node.type] || { icon: '❓', color: '#888', label: '未知' };

  return (
    <div className="p-3">
      {/* 节点类型头部 */}
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-700">
        <span className="text-lg">{tc.icon}</span>
        <span className="text-sm font-semibold" style={{ color: tc.color }}>{tc.label}</span>
        <span className="text-xs text-gray-600 ml-auto">{node.id}</span>
      </div>

      {renderContent()}

      {/* 删除按钮 */}
      <div className="mt-4 pt-3 border-t border-gray-700">
        <button
          className="w-full text-sm text-red-400/70 hover:text-red-400 py-2 rounded border border-red-900/30 hover:border-red-700/50 transition-colors"
          onClick={() => removeNode(node.id)}
        >
          🗑️ 删除此节点
        </button>
      </div>
    </div>
  );
};
