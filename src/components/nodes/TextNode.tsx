import { useEffect, useState } from 'react';
import type { NodeProps } from '@xyflow/react';
import { useCanvasActions } from '../../context/CanvasActions';
import type { DesignerNode } from '../../types';
import { NodeShell } from './NodeShell';

export function TextNode({ id, data, selected }: NodeProps<DesignerNode>) {
  const { updateNodeData } = useCanvasActions();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(data.text ?? 'New thought'));

  useEffect(() => {
    setValue(String(data.text ?? ''));
  }, [data.text]);

  const commit = () => {
    setEditing(false);
    if (value !== data.text) {
      updateNodeData(id, { text: value });
    }
  };

  return (
    <NodeShell id={id} selected={selected} styleConfig={data.styleConfig} minWidth={150} minHeight={74}>
      <div className="flex h-full min-h-[74px] items-center p-4">
        {editing ? (
          <textarea
            className="nodrag h-full min-h-[54px] w-full resize-none bg-transparent text-[#20211d] outline-none"
            value={value}
            autoFocus
            onChange={(event) => setValue(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') commit();
              if (event.key === 'Escape') {
                setValue(String(data.text ?? ''));
                setEditing(false);
              }
            }}
          />
        ) : (
          <p
            className="whitespace-pre-wrap leading-snug text-[#20211d]"
            onDoubleClick={(event) => {
              event.stopPropagation();
              setEditing(true);
            }}
          >
            {String(data.text ?? 'New thought')}
          </p>
        )}
      </div>
    </NodeShell>
  );
}
