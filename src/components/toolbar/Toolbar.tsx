/**
 * 工具栏 — 导出、导入、撤销重做、缩放控制、AI生成
 */

import React, { useRef } from 'react';
import { useGameFlowStore } from '../../store';
import { exportToIR, generateAIPrompt } from '../../utils/irExporter';
import { exportToYAML, exportToJSON } from '../../utils/exporter';

interface ToolbarProps {
  fitView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ fitView, zoomIn, zoomOut }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nodes = useGameFlowStore((s) => s.nodes);
  const edges = useGameFlowStore((s) => s.edges);
  const projectConfig = useGameFlowStore((s) => s.projectConfig);
  const loadProject = useGameFlowStore((s) => s.loadProject);
  const undo = useGameFlowStore((s) => s.undo);
  const redo = useGameFlowStore((s) => s.redo);
  const canUndo = useGameFlowStore((s) => s.canUndo);
  const canRedo = useGameFlowStore((s) => s.canRedo);

  /** 导出 YAML */
  const handleExportYAML = () => {
    const ir = exportToIR(nodes, edges, projectConfig);
    const yaml = exportToYAML(ir);
    downloadFile(yaml, `${projectConfig.name}.ir.yaml`, 'text/yaml');
  };

  /** 导出 JSON */
  const handleExportJSON = () => {
    const ir = exportToIR(nodes, edges, projectConfig);
    const json = exportToJSON(ir);
    downloadFile(json, `${projectConfig.name}.ir.json`, 'application/json');
  };

  /** 导入项目 */
  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (data.nodes && data.edges) {
          loadProject(data.nodes, data.edges, data.project);
        }
      } catch {
        alert('导入失败：文件格式错误');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  /** AI 生成（模拟，打印 Prompt） */
  const handleAIGenerate = () => {
    const ir = exportToIR(nodes, edges, projectConfig);
    const prompt = generateAIPrompt(ir);
    console.log('=== AI Prompt ===');
    console.log(prompt);
    const win = window.open('', '_blank', 'width=800,height=600');
    if (win) {
      win.document.write(`<html><head><title>AI Prompt</title><style>body{font-family:monospace;background:#1a1d27;color:#e1e4ed;padding:20px;white-space:pre-wrap;font-size:13px;}</style></head><body>${prompt.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</body></html>`);
      win.document.close();
    }
  };

  /** 自动布局（简单网格排列） */
  const handleAutoLayout = () => {
    const setNodes = useGameFlowStore.getState().setNodes;
    const currentNodes = useGameFlowStore.getState().nodes;
    const cols = Math.ceil(Math.sqrt(currentNodes.length));
    const updated = currentNodes.map((node, i) => ({
      ...node,
      position: {
        x: (i % cols) * 320 + 50,
        y: Math.floor(i / cols) * 250 + 50,
      },
    }));
    setNodes(updated);
  };

  return (
    <div className="flex items-center gap-1 px-3 py-2 bg-[#1a1d27] border-b border-gray-700/50">
      {/* 项目名称 */}
      <span className="text-sm font-bold text-indigo-400 mr-3">🎮 GameFlow</span>

      <div className="w-px h-5 bg-gray-700" />

      {/* 撤销/重做 */}
      <ToolbarButton label="↩️ 撤销" onClick={undo} disabled={!canUndo()} title="撤销 (Ctrl+Z)" />
      <ToolbarButton label="↪️ 重做" onClick={redo} disabled={!canRedo()} title="重做 (Ctrl+Y)" />

      <div className="w-px h-5 bg-gray-700" />

      {/* 缩放 */}
      <ToolbarButton label="🔍+" onClick={zoomIn} title="放大" />
      <ToolbarButton label="🔍-" onClick={zoomOut} title="缩小" />
      <ToolbarButton label="⊡ 适配" onClick={fitView} title="适配视图" />
      <ToolbarButton label="📐 布局" onClick={handleAutoLayout} title="自动布局" />

      <div className="w-px h-5 bg-gray-700" />

      {/* 导出/导入 */}
      <ToolbarButton label="📄 YAML" onClick={handleExportYAML} title="导出 IR (YAML)" />
      <ToolbarButton label="📋 JSON" onClick={handleExportJSON} title="导出 IR (JSON)" />
      <ToolbarButton label="📂 导入" onClick={handleImport} title="导入项目" />

      <div className="w-px h-5 bg-gray-700" />

      {/* AI 生成 */}
      <button
        className="px-3 py-1.5 rounded text-xs font-medium bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-400 hover:to-purple-400 transition-all"
        onClick={handleAIGenerate}
        title="生成 AI Prompt"
      >
        🤖 AI 生成
      </button>

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* 节点/连线统计 */}
      <div className="ml-auto text-xs text-gray-500">
        {nodes.length} 节点 · {edges.length} 连线
      </div>
    </div>
  );
};

/** 工具栏按钮 */
const ToolbarButton: React.FC<{
  label: string;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
}> = ({ label, onClick, disabled, title }) => (
  <button
    className={`px-2 py-1.5 rounded text-xs transition-colors ${
      disabled
        ? 'text-gray-600 cursor-not-allowed'
        : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
    }`}
    onClick={onClick}
    disabled={disabled}
    title={title}
  >
    {label}
  </button>
);

/** 下载文件辅助函数 */
function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
