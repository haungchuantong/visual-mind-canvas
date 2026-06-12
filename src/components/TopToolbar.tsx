import { ArrowLeft, Download, Redo2, Save, Trash2, Undo2 } from 'lucide-react';

type TopToolbarProps = {
  projectName: string;
  category: string;
  onProjectNameChange: (value: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onExport: () => void;
  onClear: () => void;
  onBack: () => void;
  canUndo: boolean;
  canRedo: boolean;
  saveState: string;
};

export function TopToolbar({
  projectName,
  category,
  onProjectNameChange,
  onUndo,
  onRedo,
  onSave,
  onExport,
  onClear,
  onBack,
  canUndo,
  canRedo,
  saveState,
}: TopToolbarProps) {
  return (
    <header className="app-chrome pointer-events-auto absolute left-4 right-4 top-4 z-30 flex h-14 items-center justify-between rounded-[12px] border border-black/10 bg-[#fbfaf6]/82 px-3 shadow-panel backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-3">
        <button className="tool-button" type="button" onClick={onBack} title="返回文件库">
          <ArrowLeft size={16} />
        </button>
        <div className="hidden max-w-[360px] truncate text-xs text-[#72746b] xl:block">
          Visual Mind Canvas / {category} / {projectName || 'Untitled Canvas'}
        </div>
        <input
          className="w-[240px] max-w-[34vw] rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-[15px] font-semibold text-ink outline-none transition focus:border-black/10 focus:bg-white/70"
          value={projectName}
          onChange={(event) => onProjectNameChange(event.target.value)}
          aria-label="项目名称"
        />
        <span className="hidden text-xs text-[#7b7d73] md:inline">{saveState}</span>
      </div>

      <div className="flex items-center gap-2">
        <button className="tool-button" type="button" onClick={onUndo} disabled={!canUndo} title="撤销">
          <Undo2 size={16} />
        </button>
        <button className="tool-button" type="button" onClick={onRedo} disabled={!canRedo} title="重做">
          <Redo2 size={16} />
        </button>
        <span className="mx-1 h-6 w-px bg-black/10" />
        <button className="tool-button" type="button" onClick={onSave} title="保存">
          <Save size={16} />
        </button>
        <button className="tool-button" type="button" onClick={onExport} title="导出 PNG">
          <Download size={16} />
        </button>
        <button className="tool-button" type="button" onClick={onClear} title="清空画布">
          <Trash2 size={16} />
        </button>
      </div>
    </header>
  );
}
