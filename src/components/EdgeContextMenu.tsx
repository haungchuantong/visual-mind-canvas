import { Pencil, Unlink, X } from 'lucide-react';

type EdgeContextMenuProps = {
  x: number;
  y: number;
  onEditLabel: () => void;
  onDisconnect: () => void;
  onClose: () => void;
};

export function EdgeContextMenu({ x, y, onEditLabel, onDisconnect, onClose }: EdgeContextMenuProps) {
  return (
    <div
      className="fixed z-50 w-44 rounded-[10px] border border-black/10 bg-[#fbfaf6]/95 p-1.5 text-[13px] shadow-panel backdrop-blur-xl"
      style={{ left: x, top: y }}
      role="menu"
    >
      <button className="menu-item" type="button" onClick={onEditLabel}>
        <span className="text-[#5b5d54]">
          <Pencil size={15} />
        </span>
        <span>编辑标签</span>
      </button>
      <button className="menu-item" type="button" onClick={onDisconnect}>
        <span className="text-[#5b5d54]">
          <Unlink size={15} />
        </span>
        <span>断开连接</span>
      </button>
      <button className="menu-item" type="button" onClick={onClose}>
        <span className="text-[#5b5d54]">
          <X size={15} />
        </span>
        <span>取消</span>
      </button>
    </div>
  );
}
