/**
 * GameFlow 主应用
 * 基于 React Flow 的可视化节点编辑器
 *
 * 性能优化：画布区域已拆分为独立组件 CanvasArea
 * 侧边栏操作不会触发画布重渲染，拖拽不会触发侧边栏重渲染
 */

import React, { useCallback } from 'react';
import { useReactFlow } from 'reactflow';

import { NodePanel, PropertiesPanel, OutlinePanel } from './components/panels';
import { Toolbar } from './components/toolbar/Toolbar';
import CanvasArea from './components/CanvasArea';
import { useGameFlowStore } from './store';

const App: React.FC = () => {
  const { fitView, zoomIn, zoomOut } = useReactFlow();

  /* ---- 侧边栏状态 ---- */
  const sidebarTab = useGameFlowStore((s) => s.sidebarTab);
  const setSidebarTab = useGameFlowStore((s) => s.setSidebarTab);
  const removeNode = useGameFlowStore((s) => s.removeNode);

  /* ---- 键盘删除节点 ---- */
  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        const selectedId = useGameFlowStore.getState().selectedNodeId;
        if (selectedId) {
          removeNode(selectedId);
        }
      }
    },
    [removeNode]
  );

  return (
    <div className="flex flex-col h-screen w-screen" onKeyDown={onKeyDown} tabIndex={0}>
      {/* 顶部工具栏 */}
      <Toolbar
        fitView={() => fitView({ padding: 0.2 })}
        zoomIn={() => zoomIn()}
        zoomOut={() => zoomOut()}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* 左侧边栏 */}
        <div className="w-72 bg-[#1a1d27] border-r border-gray-700/50 flex flex-col overflow-hidden">
          {/* Tab 切换 */}
          <div className="flex border-b border-gray-700/50">
            {(['nodes', 'properties', 'outline'] as const).map((tab) => (
              <button
                key={tab}
                className={`flex-1 py-2 text-xs font-medium transition-colors ${
                  sidebarTab === tab
                    ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-500/5'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
                onClick={() => setSidebarTab(tab)}
              >
                {tab === 'nodes' ? '📦 节点' : tab === 'properties' ? '⚙️ 属性' : '📑 大纲'}
              </button>
            ))}
          </div>

          {/* 面板内容 */}
          <div className="flex-1 overflow-y-auto sidebar-scroll">
            {sidebarTab === 'nodes' && <NodePanel />}
            {sidebarTab === 'properties' && <PropertiesPanel />}
            {sidebarTab === 'outline' && <OutlinePanel />}
          </div>
        </div>

        {/* 画布区域（独立组件，与侧边栏渲染隔离） */}
        <CanvasArea />
      </div>
    </div>
  );
};

export default App;
