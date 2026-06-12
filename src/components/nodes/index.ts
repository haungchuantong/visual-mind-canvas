import type { NodeTypes } from '@xyflow/react';
import { ImageNode } from './ImageNode';
import { NoteNode } from './NoteNode';
import { PatternNode } from './PatternNode';
import { SwatchNode } from './SwatchNode';
import { TextNode } from './TextNode';

export const nodeTypes: NodeTypes = {
  text: TextNode,
  image: ImageNode,
  swatch: SwatchNode,
  note: NoteNode,
  pattern: PatternNode,
};
