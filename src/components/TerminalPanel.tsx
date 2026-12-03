import { useEffect, useRef, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import '@xterm/xterm/css/xterm.css'

type Props = {
  isTerminalRunning: boolean
}

export function TerminalPanel({ isTerminalRunning }: Props) {
  const terminalRef = useRef<HTMLDivElement>(null)
  const terminalInstance = useRef<Terminal | null>(null)
  const fitAddon = useRef<FitAddon | null>(null)
  const [terminalHeight, setTerminalHeight] = useState(200)
  const [isResizing, setIsResizing] = useState(false)
  const resizeHandleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!terminalRef.current) return

    // Initialize xterm.js
    const terminal = new Terminal({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Consolas, "Courier New", monospace',
      theme: {
        background: '#1e1e1e',
        foreground: '#d4d4d4',
        cursor: '#ffffff',
      },
    })

    const fitAddonInstance = new FitAddon()
    terminal.loadAddon(fitAddonInstance)
    terminal.open(terminalRef.current)
    fitAddonInstance.fit()

    terminalInstance.current = terminal
    fitAddon.current = fitAddonInstance

    // Handle user input
    terminal.onData((data) => {
      if (isTerminalRunning) {
        invoke('send_terminal_input', { data: new TextEncoder().encode(data) }).catch((e) => {
          console.error('Failed to send input:', e)
        })
      }
    })

    // Listen for terminal data from backend
    const unlisten = listen('terminal-data', (event) => {
      const data = event.payload as number[]
      terminal.write(new Uint8Array(data))
    })

    // Listen for terminal exit
    const unlistenExit = listen('terminal-exited', () => {
      terminal.writeln('\r\n\x1b[31mTerminal exited\x1b[0m')
    })

    return () => {
      unlisten.then((fn) => fn?.())
      unlistenExit.then((fn) => fn?.())
      terminal.dispose()
    }
  }, [isTerminalRunning])

  // Fit terminal on resize
  useEffect(() => {
    if (fitAddon.current) {
      fitAddon.current.fit()
    }
  }, [terminalHeight])

  // Handle resize
  useEffect(() => {
    if (!isResizing) return

    const handleMouseMove = (e: MouseEvent) => {
      const newHeight = window.innerHeight - e.clientY
      setTerminalHeight(Math.max(100, Math.min(600, newHeight)))
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing])

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }

  return (
      <div className="terminal-panel" style={{ height: `${terminalHeight}px` }}>
        <div className="terminal-header">
          <span className="terminal-title">Terminal</span>
        </div>
        <div className="terminal-content" ref={terminalRef} style={{ height: 'calc(100% - 40px)' }} />
        <div
          className="terminal-resize-handle"
          ref={resizeHandleRef}
          onMouseDown={handleMouseDown}
        />
      </div>
  )
}
