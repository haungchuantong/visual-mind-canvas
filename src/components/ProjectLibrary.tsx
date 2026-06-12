import { useMemo, useState } from 'react';
import {
  Archive,
  Clock3,
  Copy,
  Folder,
  Heart,
  LayoutGrid,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CanvasProject, LibraryView, ProjectCategory } from '../types';
import { libraryViews, projectCategories } from '../types';

type ProjectLibraryProps = {
  projects: CanvasProject[];
  onCreateProject: (input: { name: string; category: ProjectCategory; tags: string[] }) => void;
  onOpenProject: (id: string) => void;
  onRenameProject: (id: string, name: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onToggleFavorite: (id: string) => void;
};

type NewProjectModalProps = {
  onClose: () => void;
  onCreate: (input: { name: string; category: ProjectCategory; tags: string[] }) => void;
};

const viewIcons: Record<LibraryView, React.ReactNode> = {
  最近打开: <Clock3 size={16} />,
  我的画布: <LayoutGrid size={16} />,
  收藏画布: <Heart size={16} />,
  回收站: <Trash2 size={16} />,
  作品集项目: <Folder size={16} />,
  'AI 提示词整理': <Sparkles size={16} />,
  品牌视觉分析: <Folder size={16} />,
  视频分镜规划: <Folder size={16} />,
  'UI / App 设计': <Folder size={16} />,
  海报设计: <Folder size={16} />,
  灵感收集: <Folder size={16} />,
  未分类: <Archive size={16} />,
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function parseTags(value: string) {
  return value
    .split(/[,，\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function EmptyThumbnail() {
  return (
    <div className="canvas-grid flex h-full w-full items-center justify-center">
      <div className="h-16 w-24 rounded-xl border border-black/10 bg-[#fffefa]/80 shadow-node" />
      <div className="-ml-8 mt-12 h-11 w-11 rounded-full border border-black/10 bg-[#b9a279]" />
    </div>
  );
}

function NewProjectModal({ onClose, onCreate }: NewProjectModalProps) {
  const [name, setName] = useState('Untitled Canvas');
  const [category, setCategory] = useState<ProjectCategory>('作品集项目');
  const [tags, setTags] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onCreate({
      name: name.trim() || 'Untitled Canvas',
      category,
      tags: parseTags(tags),
    });
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#1d1e1a]/18 p-5 backdrop-blur-sm">
      <form
        className="w-full max-w-[460px] rounded-[18px] border border-black/10 bg-[#fbfaf6] p-5 shadow-panel"
        onSubmit={submit}
      >
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#777970]">New Canvas</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">新建画布</h2>
        </div>

        <label className="mb-4 block">
          <span className="field-label">项目名称</span>
          <input className="field-input" value={name} autoFocus onChange={(event) => setName(event.target.value)} />
        </label>

        <label className="mb-4 block">
          <span className="field-label">保存分类</span>
          <select
            className="field-input"
            value={category}
            onChange={(event) => setCategory(event.target.value as ProjectCategory)}
          >
            {projectCategories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="mb-5 block">
          <span className="field-label">标签</span>
          <input className="field-input" placeholder="portfolio, material, motion" value={tags} onChange={(event) => setTags(event.target.value)} />
        </label>

        <div className="flex justify-end gap-2 border-t border-black/10 pt-4">
          <button className="rounded-lg px-4 py-2 text-sm text-[#5f6158] hover:bg-black/5" type="button" onClick={onClose}>
            取消
          </button>
          <button className="rounded-lg bg-[#22231f] px-4 py-2 text-sm font-medium text-white hover:bg-[#11120f]" type="submit">
            创建
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProjectLibrary({
  projects,
  onCreateProject,
  onOpenProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onToggleFavorite,
}: ProjectLibraryProps) {
  const [activeView, setActiveView] = useState<LibraryView>('最近打开');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const viewCounts = useMemo(() => {
    const counts = new Map<LibraryView, number>();
    libraryViews.forEach((view) => counts.set(view, 0));

    projects.forEach((project) => {
      if (project.deleted) {
        counts.set('回收站', (counts.get('回收站') ?? 0) + 1);
        return;
      }

      counts.set('我的画布', (counts.get('我的画布') ?? 0) + 1);
      counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
      if (project.favorite) counts.set('收藏画布', (counts.get('收藏画布') ?? 0) + 1);
      if (project.lastOpenedAt) counts.set('最近打开', (counts.get('最近打开') ?? 0) + 1);
    });

    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return projects
      .filter((project) => {
        if (activeView === '回收站') return project.deleted;
        if (project.deleted) return false;
        if (activeView === '最近打开') return Boolean(project.lastOpenedAt);
        if (activeView === '我的画布') return true;
        if (activeView === '收藏画布') return Boolean(project.favorite);
        return project.category === activeView;
      })
      .filter((project) => {
        if (!normalizedQuery) return true;
        return [project.name, project.category, ...project.tags].join(' ').toLowerCase().includes(normalizedQuery);
      })
      .sort((a, b) => {
        const left = activeView === '最近打开' ? a.lastOpenedAt || a.updatedAt : a.updatedAt;
        const right = activeView === '最近打开' ? b.lastOpenedAt || b.updatedAt : b.updatedAt;
        return new Date(right).getTime() - new Date(left).getTime();
      });
  }, [activeView, projects, query]);

  const rename = (project: CanvasProject) => {
    const name = window.prompt('重命名项目', project.name);
    if (name?.trim()) onRenameProject(project.id, name.trim());
  };

  return (
    <main className="library-surface h-screen w-screen overflow-hidden bg-[#f6f4ee] text-ink">
      <div className="flex h-full">
        <aside className="hidden w-[268px] shrink-0 border-r border-black/10 bg-[#f3f0e8]/78 px-4 py-5 lg:block">
          <div className="mb-8 px-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#777970]">Visual Mind Canvas</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">文件库</h1>
          </div>

          <nav className="space-y-1">
            {libraryViews.map((view) => (
              <button
                key={view}
                className={`flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition ${
                  activeView === view ? 'bg-[#22231f] text-white' : 'text-[#505249] hover:bg-white/58'
                }`}
                type="button"
                onClick={() => setActiveView(view)}
              >
                <span className={activeView === view ? 'text-white' : 'text-[#7a7b72]'}>{viewIcons[view]}</span>
                <span className="min-w-0 flex-1 truncate">{view}</span>
                <span className="text-xs opacity-60">{viewCounts.get(view) ?? 0}</span>
              </button>
            ))}
          </nav>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[82px] shrink-0 items-center justify-between gap-4 border-b border-black/10 bg-[#fbfaf6]/70 px-5 backdrop-blur-xl">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#777970]">Project Library</p>
              <h2 className="mt-1 truncate text-2xl font-semibold tracking-[-0.02em] text-ink">{activeView}</h2>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
              <label className="relative hidden w-full max-w-[420px] md:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7a7b72]" size={17} />
                <input
                  className="w-full rounded-[11px] border border-black/10 bg-white/62 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-black/25 focus:bg-white"
                  placeholder="搜索画布、分类或标签"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <button
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#22231f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#11120f]"
                type="button"
                onClick={() => setModalOpen(true)}
              >
                <Plus size={17} />
                新建画布
              </button>
            </div>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {filteredProjects.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filteredProjects.map((project) => (
                  <article
                    key={project.id}
                    className="group relative overflow-hidden rounded-[16px] border border-black/10 bg-[#fbfaf6]/78 shadow-node transition hover:-translate-y-0.5 hover:border-black/18 hover:bg-[#fffefa]"
                  >
                    <button className="block w-full text-left" type="button" onClick={() => onOpenProject(project.id)}>
                      <div className="h-[176px] overflow-hidden border-b border-black/10 bg-[#efede5]">
                        {project.thumbnail ? (
                          <img className="h-full w-full object-cover" src={project.thumbnail} alt={`${project.name} 缩略图`} />
                        ) : (
                          <EmptyThumbnail />
                        )}
                      </div>

                      <div className="p-4">
                        <div className="mb-2 flex items-start gap-3">
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-base font-semibold text-ink">{project.name}</h3>
                            <p className="mt-1 text-xs text-[#72746b]">{project.category}</p>
                          </div>
                          {project.favorite && <Heart className="mt-1 fill-[#22231f] text-[#22231f]" size={16} />}
                        </div>

                        <div className="mb-3 flex items-center gap-3 text-xs text-[#686a61]">
                          <span>{project.nodes.length} 节点</span>
                          <span className="h-1 w-1 rounded-full bg-[#aaaca2]" />
                          <span>{project.edges.length} 连线</span>
                          <span className="h-1 w-1 rounded-full bg-[#aaaca2]" />
                          <span>{formatDate(project.updatedAt)}</span>
                        </div>

                        <div className="flex min-h-6 flex-wrap gap-1.5">
                          {project.tags.length ? (
                            project.tags.slice(0, 4).map((tag) => (
                              <span key={tag} className="rounded-md border border-black/10 bg-white/58 px-2 py-1 text-[11px] text-[#5f6158]">
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-[#9a9b91]">No tags</span>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="absolute right-3 top-3">
                      <button
                        className="grid h-8 w-8 place-items-center rounded-lg border border-black/10 bg-[#fbfaf6]/86 text-[#4d4f46] opacity-0 shadow-node backdrop-blur transition group-hover:opacity-100"
                        type="button"
                        onClick={() => setOpenMenuId(openMenuId === project.id ? null : project.id)}
                        title="项目操作"
                      >
                        <MoreHorizontal size={16} />
                      </button>

                      {openMenuId === project.id && (
                        <div className="absolute right-0 top-10 z-20 w-40 rounded-[10px] border border-black/10 bg-[#fbfaf6] p-1.5 text-sm shadow-panel">
                          <button className="menu-item" type="button" onClick={() => onToggleFavorite(project.id)}>
                            <Heart size={15} />
                            {project.favorite ? '取消收藏' : '收藏画布'}
                          </button>
                          <button className="menu-item" type="button" onClick={() => rename(project)}>
                            <Pencil size={15} />
                            重命名
                          </button>
                          <button className="menu-item" type="button" onClick={() => onDuplicateProject(project.id)}>
                            <Copy size={15} />
                            复制项目
                          </button>
                          <button className="menu-item" type="button" onClick={() => onDeleteProject(project.id)}>
                            <Trash2 size={15} />
                            删除
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex h-full min-h-[420px] items-center justify-center">
                <div className="max-w-[380px] text-center">
                  <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-[16px] border border-black/10 bg-[#fbfaf6] shadow-node">
                    <LayoutGrid size={24} />
                  </div>
                  <h3 className="text-lg font-semibold text-ink">这里还没有画布</h3>
                  <p className="mt-2 text-sm leading-6 text-[#707269]">创建一个新的关系画布，或者切换左侧目录查看其他项目。</p>
                  <button
                    className="mt-5 inline-flex items-center gap-2 rounded-[10px] bg-[#22231f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#11120f]"
                    type="button"
                    onClick={() => setModalOpen(true)}
                  >
                    <Plus size={17} />
                    新建画布
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {modalOpen && (
        <NewProjectModal
          onClose={() => setModalOpen(false)}
          onCreate={(input) => {
            setModalOpen(false);
            onCreateProject(input);
          }}
        />
      )}
    </main>
  );
}
