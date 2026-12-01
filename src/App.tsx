import './App.css'

import { MenuBar } from './components/MenuBar'
import { Toolbar } from './components/Toolbar'
import { Workbench } from './components/Workbench'
import { TerminalPanel } from './components/TerminalPanel'
import { Dialogs } from './components/Dialogs'
import { useIDE } from './hooks/useIDE'

function App() {
  const ide = useIDE()
  const {
    isDarkMode, setIsDarkMode, projectPath, openTabs, activeTab, menuDropdown, setMenuDropdown,
    setShowNewProjectDialog, buildStatus, isTerminalRunning,
    terminalOutput, terminalInput, setTerminalInput, handleGlobalContextMenu,
    handleOpenProject, handleNewFile, handleOpenFile, saveFile, saveFileAs, saveAll,
    handleCloseEditor, handleBuild, handleStopTerminal, handleSendCommand,
  } = ide

  const activeTabData = openTabs.find((t) => t.path === activeTab)

  return (
    <div className={`xide ${isDarkMode ? 'dark' : 'light'}`} onContextMenu={handleGlobalContextMenu}>
      <MenuBar
        menuDropdown={menuDropdown}
        onMenuToggle={(menu) => setMenuDropdown(menuDropdown === menu ? null : menu)}
        isDarkMode={isDarkMode}
        onToggleTheme={() => { setIsDarkMode(!isDarkMode); setMenuDropdown(null) }}
        onNewProject={() => setShowNewProjectDialog(true)}
        onOpenProject={handleOpenProject}
        onNewFile={handleNewFile}
        onOpenFile={handleOpenFile}
        onSave={() => activeTabData && saveFile(activeTabData)}
        onSaveAs={() => activeTabData && saveFileAs(activeTabData)}
        onSaveAll={saveAll}
        onCloseEditor={handleCloseEditor}
        onBuild={handleBuild}
      />

      <Toolbar
        projectPath={projectPath}
        buildStatus={buildStatus}
        isTerminalRunning={isTerminalRunning}
        onBuild={handleBuild}
        onStop={handleStopTerminal}
        onOpenProject={handleOpenProject}
      />

      <Workbench ide={ide} />

      <TerminalPanel
        terminalOutput={terminalOutput}
        terminalInput={terminalInput}
        setTerminalInput={setTerminalInput}
        isTerminalRunning={isTerminalRunning}
        onSend={handleSendCommand}
      />

      <Dialogs ide={ide} />
    </div>
  )
}

export default App
