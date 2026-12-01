import { Plus, X } from 'lucide-react'
import { CodeEditor } from './CodeEditor'
import { FileTree } from './FileTree'
import type { useIDE } from '../hooks/useIDE'

type IDE = ReturnType<typeof useIDE>

export function Workbench({ ide }: { ide: IDE }) {
  const {
    projectPath, fileTree, toggleFolder, openFile, handleContextMenu,
    openTabs, activeTab, setActiveTab, closeTab, handleNewFile,
    cursor, setCursor, setOpenTabs, handleEditorContextMenu, activeTabData,
  } = ide

  return (
      <div className="main-content">
        {/* Left Sidebar - Navigator */}
        <div className="sidebar left-sidebar">
          <div className="sidebar-header">
            <span className="sidebar-title">Navigator</span>
          </div>
          <div className="file-tree">
            {projectPath ? (
              <FileTree nodes={fileTree} onToggle={toggleFolder} onOpen={openFile} onContext={handleContextMenu} />
            ) : (
              <div className="empty-state">No project open</div>
            )}
          </div>
          <div className="sidebar-footer">
            <input type="text" placeholder="Filter" className="filter-input" />
          </div>
        </div>

        {/* Editor Area */}
        <div className="editor-area">
          <div className="editor-tabs">
            {openTabs.map((tab) => (
              <div
                key={tab.path}
                className={`tab${tab.path === activeTab ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.path)}
              >
                <span>{tab.name}</span>
                {tab.dirty && <span className="dirty-indicator">●</span>}
                <button
                  className="tab-close"
                  onClick={(e) => {
                    e.stopPropagation()
                    closeTab(tab.path)
                  }}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {projectPath && (
              <button className="tab-new" onClick={handleNewFile}>
                <Plus size={12} />
              </button>
            )}
          </div>
          <div className="editor-content">
            {activeTabData ? (
              <CodeEditor
                value={activeTabData.content}
                onChange={(value) => {
                  setOpenTabs((prev) =>
                    prev.map((t) =>
                      t.path === activeTab ? { ...t, content: value, dirty: true } : t
                    )
                  )
                }}
                onCursor={(line, col) => setCursor({ line, col })}
                filePath={activeTabData.path}
                onContextMenu={handleEditorContextMenu}
              />
            ) : (
              <div className="empty-editor">No file open</div>
            )}
          </div>
          <div className="editor-footer">
            <span className="status-item">Line: {cursor.line}, Col: {cursor.col}</span>
            <span className="status-item">UTF-8</span>
            <span className="status-item">
              {activeTabData?.name.split('.').pop() || 'Plain'}
            </span>
          </div>
        </div>

        {/* Right Sidebar - Inspectors */}
        <div className="sidebar right-sidebar">
          <div className="sidebar-header">
            <span className="sidebar-title">Inspectors</span>
          </div>
          <div className="inspector-section">
            <div className="inspector-header">File Info</div>
            <div className="inspector-content">
              {activeTabData ? (
                <>
                  <div className="inspector-item">
                    <span className="inspector-label">Name</span>
                    <span className="inspector-value">{activeTabData.name}</span>
                  </div>
                  <div className="inspector-item">
                    <span className="inspector-label">Path</span>
                    <span className="inspector-value">{activeTabData.path}</span>
                  </div>
                  <div className="inspector-item">
                    <span className="inspector-label">Modified</span>
                    <span className="inspector-value">{activeTabData.dirty ? 'Yes' : 'No'}</span>
                  </div>
                </>
              ) : (
                <div className="inspector-item">
                  <span className="inspector-label">No file selected</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
  )
}
