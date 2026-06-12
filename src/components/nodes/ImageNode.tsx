import type { NodeProps } from '@xyflow/react';
import type { DesignerNode } from '../../types';
import { NodeShell } from './NodeShell';

export function ImageNode({ id, data, selected }: NodeProps<DesignerNode>) {
  return (
    <NodeShell id={id} selected={selected} styleConfig={data.styleConfig} minWidth={170} minHeight={130}>
      <div className="h-full w-full p-2">
        {data.imageSrc ? (
          <img
            className="h-full w-full select-none rounded-[inherit] object-cover"
            src={String(data.imageSrc)}
            alt={String(data.title ?? 'Imported visual')}
            draggable={false}
          />
        ) : (
          <div className="grid h-full min-h-[150px] place-items-center rounded-[inherit] bg-[#eeece4] text-sm text-[#777970]">
            Image
          </div>
        )}
      </div>
    </NodeShell>
  );
}
