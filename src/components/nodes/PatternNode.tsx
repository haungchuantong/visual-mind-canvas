import type { CSSProperties } from 'react';
import type { NodeProps } from '@xyflow/react';
import type { DesignerNode } from '../../types';
import { NodeShell } from './NodeShell';

function patternStyle(pattern: string, color: string): CSSProperties {
  if (pattern === 'grid') {
    return {
      backgroundImage: `linear-gradient(${color}22 1px, transparent 1px), linear-gradient(90deg, ${color}22 1px, transparent 1px)`,
      backgroundSize: '18px 18px',
    };
  }

  if (pattern === 'stripes') {
    return {
      backgroundImage: `repeating-linear-gradient(135deg, ${color}20 0 5px, transparent 5px 14px)`,
    };
  }

  return {
    backgroundImage: `radial-gradient(${color}55 1.4px, transparent 1.6px)`,
    backgroundSize: '14px 14px',
  };
}

export function PatternNode({ id, data, selected }: NodeProps<DesignerNode>) {
  const color = String(data.patternColor ?? '#2f312c');
  const pattern = String(data.pattern ?? 'dots');

  return (
    <NodeShell id={id} selected={selected} styleConfig={data.styleConfig} minWidth={160} minHeight={170}>
      <div className="flex h-full min-h-[170px] flex-col p-3">
        <div className="min-h-0 flex-1 rounded-[12px] border border-black/5 bg-[#f5f2e9]" style={patternStyle(pattern, color)} />
        <div className="pt-3">
          <p className="text-sm font-semibold text-[#22231f]">{String(data.title ?? 'Pattern study')}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.08em] text-[#777970]">{pattern}</p>
        </div>
      </div>
    </NodeShell>
  );
}
