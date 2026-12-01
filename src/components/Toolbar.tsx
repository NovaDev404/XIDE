import { ChevronLeft, ChevronRight, Folder, Play, Search, Settings, Square } from 'lucide-react'

type BuildStatus = 'idle' | 'building' | 'completed' | 'failed'

type Props = {
  projectPath: string | null
  buildStatus: BuildStatus
  isTerminalRunning: boolean
  onBuild: () => void
  onStop: () => void
  onOpenProject: () => void
}

export function Toolbar({ projectPath, buildStatus, isTerminalRunning, onBuild, onStop, onOpenProject }: Props) {
  return (
      <div className="toolbar">
        <div className="toolbar-left">
          <button className="toolbar-btn"><ChevronLeft size={16} /></button>
          <button className="toolbar-btn"><ChevronRight size={16} /></button>
          <div className="separator"></div>
          <button
            className="toolbar-btn run-btn"
            onClick={onBuild}
            disabled={!projectPath || !isTerminalRunning}
          >
            <Play size={14} />
          </button>
          <button
            className="toolbar-btn stop-btn"
            onClick={onStop}
            disabled={!isTerminalRunning}
          >
            <Square size={14} />
          </button>
          <div className="separator"></div>
          <div className="scheme-selector">
            <span className="scheme-name">{projectPath ? projectPath.split(/[/\\]/).pop() : 'No Project'}</span>
          </div>
        </div>
        <div className="toolbar-center">
          <span className="build-status">
            {buildStatus === 'building' && 'Building...'}
            {buildStatus === 'completed' && 'Build Completed'}
            {buildStatus === 'failed' && 'Build Failed'}
            {buildStatus === 'idle' && (projectPath ? 'Ready' : 'No Project Open')}
          </span>
        </div>
        <div className="toolbar-right">
          <button className="toolbar-btn" onClick={onOpenProject}><Folder size={16} /></button>
          <button className="toolbar-btn"><Search size={16} /></button>
          <button className="toolbar-btn"><Settings size={16} /></button>
        </div>
      </div>
  )
}
