import type { ReactNode } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { Handle, NodeResizer, NodeToolbar, Position } from '@xyflow/react';
import { useCanvasActions } from '../../context/CanvasActions';
import type { StyleConfig } from '../../types';

type NodeShellProps = {
  id: string;
  selected: boolean;
  styleConfig: StyleConfig;
  children: ReactNode;
  resizable?: boolean;
  minWidth?: number;
  minHeight?: number;
  className?: string;
};

export function NodeShell({
  id,
  selected,
  styleConfig,
  children,
  resizable = true,
  minWidth = 130,
  minHeight = 72,
  className = '',
}: NodeShellProps) {
  const { beginChange, deleteNode, duplicateNode } = useCanvasActions();

  return (
    <div className="relative h-full w-full">
      {resizable && (
        <NodeResizer
          isVisible={selected}
          minWidth={minWidth}
          minHeight={minHeight}
          lineStyle={{ borderColor: '#242520', borderWidth: 1 }}
          handleStyle={{
            width: 8,
            height: 8,
            borderRadius: 3,
            border: '1px solid #242520',
            background: '#fbfaf6',
          }}
          onResizeStart={beginChange}
        />
      )}

      <NodeToolbar isVisible={selected} position={Position.Top} offset={10}>
        <div className="nodrag flex items-center gap-1 rounded-lg border border-black/10 bg-[#fbfaf6]/95 p-1 shadow-node backdrop-blur">
          <button
            className="grid h-7 w-7 place-items-center rounded-md text-[#3d3f38] hover:bg-black/5"
            type="button"
            title="复制"
            onClick={() => duplicateNode(id)}
          >
            <Copy size={14} />
          </button>
          <button
            className="grid h-7 w-7 place-items-center rounded-md text-[#3d3f38] hover:bg-black/5"
            type="button"
            title="删除"
            onClick={() => deleteNode(id)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </NodeToolbar>

      <Handle type="target" position={Position.Left} />
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Right} />
      <Handle type="source" position={Position.Bottom} />

      <section
        className={`h-full w-full overflow-hidden border bg-white shadow-node ${className}`}
        style={{
          backgroundColor: styleConfig.backgroundColor,
          borderColor: styleConfig.borderColor,
          borderRadius: styleConfig.radius,
          opacity: styleConfig.opacity,
          fontSize: styleConfig.textSize,
        }}
      >
        {children}
      </section>
    </div>
  );
}
