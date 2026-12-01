export type FileNode = {
  name: string
  path: string
  kind: 'folder' | 'file'
  expanded?: boolean
  selected?: boolean
  children?: FileNode[]
}

export type OpenTab = {
  name: string
  path: string
  content: string
  dirty: boolean
}

export type MenuDropdown = 'file' | 'edit' | 'product' | null

export type ContextMenuTarget =
  | { type: 'file'; path: string; name: string }
  | { type: 'folder'; path: string; name: string; expanded?: boolean }
  | { type: 'editor' }
  | null
