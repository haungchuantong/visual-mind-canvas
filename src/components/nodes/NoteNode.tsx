import { useEffect, useState } from 'react';
import type { NodeProps } from '@xyflow/react';
import { useCanvasActions } from '../../context/CanvasActions';
import type { DesignerNode } from '../../types';
import { NodeShell } from './NodeShell';

export function NoteNode({ id, data, selected }: NodeProps<DesignerNode>) {
  const { updateNodeData } = useCanvasActions();
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(String(data.body ?? 'Design logic'));

  useEffect(() => {
    setBody(String(data.body ?? ''));
  }, [data.body]);

  const commit = () => {
    setEditing(false);
    if (body !== data.body) {
      updateNodeData(id, { body });
    }
  };

  return (
    <NodeShell id={id} selected={selected} styleConfig={data.styleConfig} minWidth={210} minHeight={170}>
      <div className="flex h-full min-h-[170px] flex-col p-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86877d]">Rationale</p>
        {editing ? (
          <textarea
            className="nodrag min-h-0 flex-1 resize-none bg-transparent leading-relaxed text-[#252620] outline-none"
            value={body}
            autoFocus
            onChange={(event) => setBody(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') commit();
              if (event.key === 'Escape') {
                setBody(String(data.body ?? ''));
                setEditing(false);
              }
            }}
          />
        ) : (
          <p
            className="whitespace-pre-wrap leading-relaxed text-[#252620]"
            onDoubleClick={(event) => {
              event.stopPropagation();
              setEditing(true);
            }}
          >
            {String(data.body ?? 'Design logic')}
          </p>
        )}
      </div>
    </NodeShell>
  );
}
