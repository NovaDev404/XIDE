import { X } from 'lucide-react'
import type { useIDE } from '../hooks/useIDE'

type IDE = ReturnType<typeof useIDE>

export function Dialogs({ ide }: { ide: IDE }) {
  const {
    showNewProjectDialog, setShowNewProjectDialog, newProjectName, setNewProjectName,
    newProjectError, setNewProjectError, isCreatingProject, handleNewProject,
    showProjectSwitchDialog, handleCancelProjectSwitch, handleConfirmProjectSwitch,
    handleSaveAllAndSwitch, showCloseDialog, handleCancelClose, handleConfirmClose,
    handleSaveAndClose, contextMenu, setContextMenu, openFile, handleRenameFile,
    toggleFolder, handleDeleteFile, showRenameDialog, newFileName, setNewFileName,
    handleCancelRename, handleConfirmRename,
  } = ide

  return (
    <>
      {/* New Project Dialog */}
      {showNewProjectDialog && (
        <div className="dialog-overlay" onClick={() => setShowNewProjectDialog(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>New Project</h3>
              <button className="dialog-close" onClick={() => setShowNewProjectDialog(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="dialog-body">
              <label htmlFor="project-name">Project Name</label>
              <input
                id="project-name"
                type="text"
                value={newProjectName}
                onChange={(e) => {
                  // Auto-convert spaces to underscores
                  const value = e.target.value.replace(/ /g, '_')
                  setNewProjectName(value)
                  setNewProjectError('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleNewProject()
                  }
                }}
                disabled={isCreatingProject}
                autoFocus
              />
              <div className="hint-text">Only a-z, A-Z, 0-9, _, and - are allowed</div>
              {newProjectError && <div className="error-text">{newProjectError}</div>}
            </div>
            <div className="dialog-footer">
              <button className="btn-secondary" onClick={() => setShowNewProjectDialog(false)} disabled={isCreatingProject}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleNewProject} disabled={isCreatingProject}>
                {isCreatingProject ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Project Switch Dialog */}
      {showProjectSwitchDialog && (
        <div className="dialog-overlay" onClick={handleCancelProjectSwitch}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Unsaved Changes</h3>
              <button className="dialog-close" onClick={handleCancelProjectSwitch}>
                <X size={16} />
              </button>
            </div>
            <div className="dialog-body">
              <p>You have unsaved changes. Switching projects will close all open files.</p>
            </div>
            <div className="dialog-footer">
              <button className="btn-secondary" onClick={handleCancelProjectSwitch}>
                Cancel
              </button>
              <button className="btn-secondary" onClick={handleConfirmProjectSwitch}>
                Discard &amp; Switch
              </button>
              <button className="btn-primary" onClick={handleSaveAllAndSwitch}>
                Save All &amp; Switch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Close Tab Dialog */}
      {showCloseDialog && (
        <div className="dialog-overlay" onClick={handleCancelClose}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Unsaved Changes</h3>
              <button className="dialog-close" onClick={handleCancelClose}>
                <X size={16} />
              </button>
            </div>
            <div className="dialog-body">
              <p>This file has unsaved changes. What would you like to do?</p>
            </div>
            <div className="dialog-footer">
              <button className="btn-secondary" onClick={handleCancelClose}>
                Cancel
              </button>
              <button className="btn-secondary" onClick={handleConfirmClose}>
                Don't Save
              </button>
              <button className="btn-primary" onClick={handleSaveAndClose}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={() => setContextMenu(null)}
        >
          {contextMenu.target?.type === 'file' && (
            <>
              <div className="context-menu-item" onClick={() => openFile((contextMenu.target as any).path)}>
                Open
              </div>
              <div className="context-menu-item" onClick={() => handleRenameFile((contextMenu.target as any).path, (contextMenu.target as any).name)}>
                Rename
              </div>
              <div className="context-menu-separator" />
              <div className="context-menu-item" onClick={() => handleDeleteFile((contextMenu.target as any).path)}>
                Delete
              </div>
            </>
          )}
          {contextMenu.target?.type === 'folder' && (
            <>
              <div className="context-menu-item" onClick={() => toggleFolder({ kind: 'folder', path: (contextMenu.target as any).path, name: (contextMenu.target as any).name })}>
                {(contextMenu.target as { expanded?: boolean }).expanded ? 'Collapse' : 'Expand'}
              </div>
              <div className="context-menu-item" onClick={() => handleRenameFile((contextMenu.target as any).path, (contextMenu.target as any).name)}>
                Rename
              </div>
            </>
          )}
          {contextMenu.target?.type === 'editor' && (
            <>
              <div className="context-menu-item" onClick={() => {
                const event = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true })
                window.dispatchEvent(event)
              }}>
                Undo
              </div>
              <div className="context-menu-item" onClick={() => {
                const event = new KeyboardEvent('keydown', { key: 'y', ctrlKey: true })
                window.dispatchEvent(event)
              }}>
                Redo
              </div>
              <div className="context-menu-separator" />
              <div className="context-menu-item" onClick={() => document.execCommand('cut')}>
                Cut
              </div>
              <div className="context-menu-item" onClick={() => document.execCommand('copy')}>
                Copy
              </div>
              <div className="context-menu-item" onClick={() => document.execCommand('paste')}>
                Paste
              </div>
              <div className="context-menu-separator" />
              <div className="context-menu-item" onClick={() => document.execCommand('selectAll')}>
                Select All
              </div>
            </>
          )}
        </div>
      )}

      {/* Rename Dialog */}
      {showRenameDialog && (
        <div className="dialog-overlay" onClick={handleCancelRename}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Rename</h3>
              <button className="dialog-close" onClick={handleCancelRename}>
                <X size={16} />
              </button>
            </div>
            <div className="dialog-body">
              <label htmlFor="file-name">New Name</label>
              <input
                id="file-name"
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleConfirmRename()
                  }
                }}
                autoFocus
              />
            </div>
            <div className="dialog-footer">
              <button className="btn-secondary" onClick={handleCancelRename}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleConfirmRename}>
                Rename
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
