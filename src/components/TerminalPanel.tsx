type Props = {
  terminalOutput: string[]
  terminalInput: string
  setTerminalInput: (value: string) => void
  isTerminalRunning: boolean
  onSend: () => void
}

export function TerminalPanel({ terminalOutput, terminalInput, setTerminalInput, isTerminalRunning, onSend }: Props) {
  return (
      <div className="terminal-panel">
        <div className="terminal-header">
          <span className="terminal-title">Terminal</span>
        </div>
        <div className="terminal-content">
          {terminalOutput.length === 0 && (
            <div className="terminal-empty">Terminal ready.</div>
          )}
          {terminalOutput.map((line, index) => (
            <div key={index} className="terminal-line">
              {line}
            </div>
          ))}
        </div>
        <div className="terminal-input-container">
          <span className="terminal-prompt">$</span>
          <input
            type="text"
            className="terminal-input"
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSend()
              }
            }}
            placeholder="Enter command..."
            disabled={!isTerminalRunning}
          />
        </div>
      </div>
  )
}
