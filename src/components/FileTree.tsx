import { FileText, Folder, FolderOpen } from 'lucide-react'
import type { FileNode } from '../types'

type Props = {
  nodes: FileNode[]
  depth?: number
  onToggle: (node: FileNode) => void
  onOpen: (path: string) => void
  onContext: (e: React.MouseEvent, node: FileNode) => void
}

export function FileTree({ nodes, depth = 0, onToggle, onOpen, onContext }: Props) {
  return (
    <>
      {nodes.map((node) => (
        <div key={node.path}>
          <div
            className={`file-item${node.kind === 'folder' ? ' folder' : ''}${node.selected ? ' selected' : ''}`}
            style={{ paddingLeft: `${12 + depth * 16}px` }}
            onClick={() => (node.kind === 'folder' ? onToggle(node) : onOpen(node.path))}
            onContextMenu={(e) => {
              e.preventDefault()
              onContext(e, node)
            }}
          >
            <span className="file-icon">
              {node.kind === 'folder' ? (
                node.expanded ? <FolderOpen size={14} /> : <Folder size={14} />
              ) : (
                <FileText size={14} />
              )}
            </span>
            <span className="file-name">{node.name}</span>
          </div>
          {node.expanded && node.children && (
            <FileTree
              nodes={node.children}
              depth={depth + 1}
              onToggle={onToggle}
              onOpen={onOpen}
              onContext={onContext}
            />
          )}
        </div>
      ))}
    </>
  )
}
