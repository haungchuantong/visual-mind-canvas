import type { DesignerEdge, DesignerNode, StyleConfig } from '../types';

type PropertiesPanelProps = {
  node?: DesignerNode;
  edge?: DesignerEdge;
  onNodeStyleChange: (patch: Partial<StyleConfig>) => void;
  onNodeDataChange: (patch: Partial<DesignerNode['data']>) => void;
  onEdgeChange: (patch: Partial<DesignerEdge>) => void;
};

export function PropertiesPanel({ node, edge, onNodeStyleChange, onNodeDataChange, onEdgeChange }: PropertiesPanelProps) {
  if (!node && !edge) return null;

  if (edge) {
    return (
      <aside className="app-chrome absolute bottom-4 right-4 top-20 z-30 w-[300px] overflow-y-auto rounded-[14px] border border-black/10 bg-[#fbfaf6]/86 p-4 shadow-panel backdrop-blur-xl">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#777970]">Edge</p>
          <h2 className="mt-1 text-lg font-semibold text-ink">关系线</h2>
        </div>

        <label className="mb-4 block">
          <span className="field-label">标签</span>
          <input
            className="field-input"
            value={String(edge.label ?? '')}
            onChange={(event) => onEdgeChange({ label: event.target.value })}
          />
        </label>
      </aside>
    );
  }

  if (!node) return null;

  const activeNode = node;
  const style = activeNode.data.styleConfig;

  return (
    <aside className="app-chrome absolute bottom-4 right-4 top-20 z-30 w-[316px] overflow-y-auto rounded-[14px] border border-black/10 bg-[#fbfaf6]/86 p-4 shadow-panel backdrop-blur-xl">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#777970]">Inspector</p>
        <h2 className="mt-1 text-lg font-semibold text-ink">属性</h2>
      </div>

      {(activeNode.type === 'text' || activeNode.type === 'note') && (
        <label className="mb-4 block">
          <span className="field-label">{activeNode.type === 'note' ? '说明内容' : '文本'}</span>
          <textarea
            className="field-input min-h-[92px] resize-none"
            value={String(activeNode.type === 'note' ? activeNode.data.body ?? '' : activeNode.data.text ?? '')}
            onChange={(event) => onNodeDataChange(activeNode.type === 'note' ? { body: event.target.value } : { text: event.target.value })}
          />
        </label>
      )}

      {activeNode.type === 'swatch' && (
        <>
          <label className="mb-4 block">
            <span className="field-label">颜色</span>
            <div className="flex gap-2">
              <input
                className="h-10 w-12 rounded-lg border border-black/10 bg-white p-1"
                type="color"
                value={String(activeNode.data.color ?? '#d6bfa2')}
                onChange={(event) => onNodeDataChange({ color: event.target.value })}
              />
              <input
                className="field-input"
                value={String(activeNode.data.color ?? '#d6bfa2')}
                onChange={(event) => onNodeDataChange({ color: event.target.value })}
              />
            </div>
          </label>
          <label className="mb-4 block">
            <span className="field-label">名称</span>
            <input
              className="field-input"
              value={String(activeNode.data.colorName ?? '')}
              onChange={(event) => onNodeDataChange({ colorName: event.target.value })}
            />
          </label>
        </>
      )}

      {activeNode.type === 'pattern' && (
        <>
          <label className="mb-4 block">
            <span className="field-label">图案名称</span>
            <input
              className="field-input"
              value={String(activeNode.data.title ?? '')}
              onChange={(event) => onNodeDataChange({ title: event.target.value })}
            />
          </label>
          <label className="mb-4 block">
            <span className="field-label">图案颜色</span>
            <input
              className="h-10 w-full rounded-lg border border-black/10 bg-white p-1"
              type="color"
              value={String(activeNode.data.patternColor ?? '#2f312c')}
              onChange={(event) => onNodeDataChange({ patternColor: event.target.value })}
            />
          </label>
        </>
      )}

      <div className="space-y-4 border-t border-black/10 pt-4">
        <label className="block">
          <span className="field-label">文字大小</span>
          <input
            className="w-full accent-[#262722]"
            type="range"
            min="10"
            max="34"
            value={style.textSize}
            onChange={(event) => onNodeStyleChange({ textSize: Number(event.target.value) })}
          />
        </label>

        <label className="block">
          <span className="field-label">背景色</span>
          <input
            className="h-10 w-full rounded-lg border border-black/10 bg-white p-1"
            type="color"
            value={style.backgroundColor}
            onChange={(event) => onNodeStyleChange({ backgroundColor: event.target.value })}
          />
        </label>

        <label className="block">
          <span className="field-label">边框</span>
          <input
            className="h-10 w-full rounded-lg border border-black/10 bg-white p-1"
            type="color"
            value={style.borderColor}
            onChange={(event) => onNodeStyleChange({ borderColor: event.target.value })}
          />
        </label>

        <label className="block">
          <span className="field-label">圆角</span>
          <input
            className="w-full accent-[#262722]"
            type="range"
            min="0"
            max="32"
            value={style.radius}
            onChange={(event) => onNodeStyleChange({ radius: Number(event.target.value) })}
          />
        </label>

        <label className="block">
          <span className="field-label">透明度</span>
          <input
            className="w-full accent-[#262722]"
            type="range"
            min="0.25"
            max="1"
            step="0.05"
            value={style.opacity}
            onChange={(event) => onNodeStyleChange({ opacity: Number(event.target.value) })}
          />
        </label>
      </div>
    </aside>
  );
}
