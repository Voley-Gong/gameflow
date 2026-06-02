/**
 * 自定义连线组件
 * 根据 EdgeType 渲染不同样式的连线
 */

import React from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from 'reactflow';
import { useGameFlowStore } from '../../store';

/** 连线样式映射 */
const edgeStyles: Record<string, { stroke: string; strokeWidth: number; strokeDasharray?: string }> = {
  data_flow: { stroke: '#6366f1', strokeWidth: 2 },
  dependency: { stroke: '#f59e0b', strokeWidth: 2, strokeDasharray: '8 4' },
  reference: { stroke: '#22c55e', strokeWidth: 2, strokeDasharray: '2 4' },
  event_trigger: { stroke: '#ef4444', strokeWidth: 2, strokeDasharray: '5 3' },
};

/** 连线类型标签 */
const edgeLabels: Record<string, string> = {
  data_flow: '数据流',
  dependency: '依赖',
  reference: '引用',
  event_trigger: '事件',
};

export const CustomEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}) => {
  const edgeType = (data?.edgeType as string) || 'data_flow';
  const style = edgeStyles[edgeType] || edgeStyles.data_flow;
  const setSelectedEdge = useGameFlowStore((s) => s.setSelectedEdge);

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          ...style,
          strokeWidth: selected ? style.strokeWidth + 1 : style.strokeWidth,
          filter: selected ? 'drop-shadow(0 0 3px rgba(255,255,255,0.3))' : undefined,
        }}
      />
      {/* 性能优化：连线标签默认隐藏，hover 或选中时才显示，减少拖拽时 DOM 同步 */}
      {(selected) && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              fontSize: 10,
              background: '#1a1d27',
              border: `1px solid ${style.stroke}`,
              borderRadius: 4,
              padding: '1px 6px',
              color: style.stroke,
              cursor: 'pointer',
            }}
            onClick={() => setSelectedEdge(id)}
          >
            {edgeLabels[edgeType] || '连线'}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};
