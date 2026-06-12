import { CircleDashed, ImagePlus, Palette, StickyNote, Type } from 'lucide-react';
import type { NodeKind } from '../types';

type ContextMenuProps = {
  x: number;
  y: number;
  onSelect: (kind: NodeKind) => void;
};

const items: Array<{ kind: NodeKind; label: string; icon: React.ReactNode }> = [
  { kind: 'text', label: '添加文本', icon: <Type size={15} /> },
  { kind: 'image', label: '导入图片', icon: <ImagePlus size={15} /> },
  { kind: 'swatch', label: '添加色卡', icon: <Palette size={15} /> },
  { kind: 'note', label: '添加说明卡', icon: <StickyNote size={15} /> },
  { kind: 'pattern', label: '添加图案', icon: <CircleDashed size={15} /> },
];

export function ContextMenu({ x, y, onSelect }: ContextMenuProps) {
  return (
    <div
      className="fixed z-50 w-48 rounded-[10px] border border-black/10 bg-[#fbfaf6]/95 p-1.5 text-[13px] shadow-panel backdrop-blur-xl"
      style={{ left: x, top: y }}
      role="menu"
    >
      {items.map((item) => (
        <button
          key={item.kind}
          className="menu-item"
          type="button"
          onClick={() => onSelect(item.kind)}
        >
          <span className="text-[#5b5d54]">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
