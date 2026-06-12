import type { Edge, Node } from '@xyflow/react';

export type NodeKind = 'text' | 'image' | 'swatch' | 'note' | 'pattern';

export type StyleConfig = {
  textSize: number;
  backgroundColor: string;
  borderColor: string;
  radius: number;
  opacity: number;
};

export type CanvasNodeData = Record<string, unknown> & {
  kind: NodeKind;
  text?: string;
  title?: string;
  body?: string;
  imageSrc?: string;
  color?: string;
  colorName?: string;
  pattern?: 'dots' | 'grid' | 'stripes';
  patternColor?: string;
  styleConfig: StyleConfig;
};

export type DesignerNode = Node<CanvasNodeData, NodeKind>;
export type DesignerEdge = Edge<Record<string, unknown>>;

export type CanvasSnapshot = {
  projectName: string;
  nodes: DesignerNode[];
  edges: DesignerEdge[];
};

export const projectCategories = [
  '作品集项目',
  'AI 提示词整理',
  '品牌视觉分析',
  '视频分镜规划',
  'UI / App 设计',
  '海报设计',
  '灵感收集',
  '未分类',
] as const;

export const libraryViews = ['最近打开', '我的画布', '收藏画布', '回收站', ...projectCategories] as const;

export type ProjectCategory = (typeof projectCategories)[number];
export type LibraryView = (typeof libraryViews)[number];

export type CanvasProject = {
  id: string;
  name: string;
  category: ProjectCategory;
  tags: string[];
  nodes: DesignerNode[];
  edges: DesignerEdge[];
  createdAt: string;
  updatedAt: string;
  lastOpenedAt?: string;
  thumbnail?: string;
  favorite?: boolean;
  deleted?: boolean;
};

export const defaultStyleConfig: StyleConfig = {
  textSize: 15,
  backgroundColor: '#fffefa',
  borderColor: '#d8d4ca',
  radius: 16,
  opacity: 1,
};
