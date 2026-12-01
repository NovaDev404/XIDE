import { Moon, Sun } from 'lucide-react'
import type { MenuDropdown } from '../types'

type Props = {
  menuDropdown: MenuDropdown
  onMenuToggle: (menu: Exclude<MenuDropdown, null>) => void
  isDarkMode: boolean
  onToggleTheme: () => void
  onNewProject: () => void
  onOpenProject: () => void
  onNewFile: () => void
  onOpenFile: () => void
  onSave: () => void
  onSaveAs: () => void
  onSaveAll: () => void
  onCloseEditor: () => void
  onBuild: () => void
}

export function MenuBar({
  menuDropdown, onMenuToggle, isDarkMode, onToggleTheme,
  onNewProject, onOpenProject, onNewFile, onOpenFile,
  onSave, onSaveAs, onSaveAll, onCloseEditor, onBuild,
}: Props) {
  return (
      <div className="menu-bar">
        <div
          className="menu-item"
          onClick={() => onMenuToggle('file')}
        >
          File
          {menuDropdown === 'file' && (
            <div className="menu-dropdown">
              <div className="menu-dropdown-item" onClick={() => onNewProject}>
                New Project
              </div>
              <div className="menu-dropdown-item" onClick={onOpenProject}>
                Open Project
              </div>
              <div className="menu-dropdown-separator" />
              <div className="menu-dropdown-item" onClick={onNewFile}>
                New File
              </div>
              <div className="menu-dropdown-item" onClick={onOpenFile}>
                Open File
              </div>
              <div className="menu-dropdown-separator" />
              <div className="menu-dropdown-item" onClick={onSave}>
                Save
              </div>
              <div className="menu-dropdown-item" onClick={onSaveAs}>
                Save As
              </div>
              <div className="menu-dropdown-item" onClick={onSaveAll}>
                Save All
              </div>
              <div className="menu-dropdown-separator" />
              <div className="menu-dropdown-item" onClick={onCloseEditor}>
                Close Editor
              </div>
            </div>
          )}
        </div>
        <div
          className="menu-item"
          onClick={() => onMenuToggle('edit')}
        >
          Edit
          {menuDropdown === 'edit' && (
            <div className="menu-dropdown">
              <div className="menu-dropdown-item" onClick={onNewFile}>
                New File
              </div>
              <div className="menu-dropdown-item" onClick={onOpenFile}>
                Open File
              </div>
              <div className="menu-dropdown-separator" />
              <div className="menu-dropdown-item" onClick={onSave}>
                Save
              </div>
              <div className="menu-dropdown-item" onClick={onSaveAs}>
                Save As
              </div>
              <div className="menu-dropdown-item" onClick={onSaveAll}>
                Save All
              </div>
              <div className="menu-dropdown-separator" />
              <div className="menu-dropdown-item" onClick={onCloseEditor}>
                Close Editor
              </div>
            </div>
          )}
        </div>
        <div className="menu-item">View</div>
        <div className="menu-item">Find</div>
        <div className="menu-item">Navigate</div>
        <div className="menu-item">Editor</div>
        <div
          className="menu-item"
          onClick={() => onMenuToggle('product')}
        >
          Product
          {menuDropdown === 'product' && (
            <div className="menu-dropdown">
              <div className="menu-dropdown-item" onClick={onBuild}>
                Build
              </div>
            </div>
          )}
        </div>
        <div className="menu-item">Debug</div>
        <div className="menu-item">Source Control</div>
        <div className="menu-item">Window</div>
        <div className="menu-item">Help</div>
        <div className="theme-toggle" onClick={onToggleTheme}>
          {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
        </div>
      </div>
  )
}
