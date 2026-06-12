import type { NodeProps } from '@xyflow/react';
import type { DesignerNode } from '../../types';
import { NodeShell } from './NodeShell';

export function SwatchNode({ id, data, selected }: NodeProps<DesignerNode>) {
  const color = String(data.color ?? '#c9a56d');

  return (
    <NodeShell id={id} selected={selected} styleConfig={data.styleConfig} minWidth={160} minHeight={190}>
      <div className="flex h-full min-h-[190px] flex-col p-3">
        <div className="min-h-0 flex-1 rounded-[12px] border border-black/5" style={{ backgroundColor: color }} />
        <div className="pt-3">
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#22231f]">{color}</p>
          <p className="mt-1 text-sm text-[#6f7168]">{String(data.colorName ?? 'Material tone')}</p>
        </div>
      </div>
    </NodeShell>
  );
}
