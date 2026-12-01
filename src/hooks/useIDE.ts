import { useState, useEffect, useCallback } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import type { FileNode, OpenTab, MenuDropdown, ContextMenuTarget } from '../types'

export function useIDE() {
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [projectPath, setProjectPath] = useState<string | null>(null)
  const [fileTree, setFileTree] = useState<FileNode[]>([])
  const [openTabs, setOpenTabs] = useState<OpenTab[]>([])
  const [activeTab, setActiveTab] = useState<string | null>(null)
  const [cursor, setCursor] = useState({ line: 1, col: 1 })
  const [menuDropdown, setMenuDropdown] = useState<MenuDropdown>(null)
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectError, setNewProjectError] = useState('')
  const [showCloseDialog, setShowCloseDialog] = useState(false)
  const [closeDialogTarget, setCloseDialogTarget] = useState<string | null>(null)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; target: ContextMenuTarget } | null>(null)
  const [pendingProjectPath, setPendingProjectPath] = useState<string | null>(null)
  const [pendingProjectCreate, setPendingProjectCreate] = useState(false)
  const [showProjectSwitchDialog, setShowProjectSwitchDialog] = useState(false)
  const [isCreatingProject, setIsCreatingProject] = useState(false)
  const [terminalOutput, setTerminalOutput] = useState<string[]>([])
  const [isTerminalRunning, setIsTerminalRunning] = useState(false)
  const [buildStatus, setBuildStatus] = useState<'idle' | 'building' | 'completed' | 'failed'>('idle')
  const [terminalInput, setTerminalInput] = useState('')

  const loadFileTree = useCallback(async (path: string) => {
    try {
      const entries = await invoke<any[]>('read_dir', { path })
      const nodes: FileNode[] = entries.map((entry) => ({
        name: entry.name,
        path: entry.path,
        kind: entry.is_dir ? 'folder' : 'file',
        expanded: false,
        selected: false,
      }))
      setFileTree(nodes)
    } catch (e) {
      console.error('Failed to load file tree:', e)
    }
  }, [])

  const applyProject = useCallback((dirPath: string) => {
    setProjectPath(dirPath)
    setOpenTabs([])
    setActiveTab(null)
    setContextMenu(null)
    loadFileTree(dirPath)
  }, [loadFileTree])

  // Load last project on startup
  useEffect(() => {
    const loadLastProject = async () => {
      try {
        const lastPath = await invoke<string | null>('load_last_project_path')
        if (lastPath) {
          applyProject(lastPath)
        }
      } catch (e) {
        console.error('Failed to load last project:', e)
      }
    }
    loadLastProject()
  }, [applyProject])

  // Save project path whenever it changes
  useEffect(() => {
    if (projectPath) {
      invoke('save_last_project_path', { path: projectPath }).catch((e) => {
        console.error('Failed to save last project path:', e)
      })
    }
  }, [projectPath])

  // Start terminal when project is opened
  useEffect(() => {
    if (projectPath && !isTerminalRunning) {
      handleStartTerminal()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectPath])

  const loadFolderChildren = useCallback(async (path: string) => {
    try {
      const entries = await invoke<any[]>('read_dir', { path })
      const children: FileNode[] = entries.map((entry) => ({
        name: entry.name,
        path: entry.path,
        kind: entry.is_dir ? 'folder' : 'file',
        expanded: false,
        selected: false,
      }))
      const updateChildren = (nodes: FileNode[]): FileNode[] =>
        nodes.map((n) =>
          n.path === path
            ? { ...n, children }
            : n.children
              ? { ...n, children: updateChildren(n.children) }
              : n
        )
      setFileTree(updateChildren)
    } catch (e) {
      console.error('Failed to load children:', e)
    }
  }, [])

  const toggleFolder = useCallback((node: FileNode) => {
    if (node.kind !== 'folder') return
    const update = (nodes: FileNode[]): FileNode[] =>
      nodes.map((n) => {
        if (n.path === node.path) {
          return { ...n, expanded: !n.expanded }
        }
        if (n.children) {
          return { ...n, children: update(n.children) }
        }
        return n
      })
    setFileTree(update)
    if (!node.expanded && (!node.children || node.children.length === 0)) {
      loadFolderChildren(node.path)
    }
  }, [loadFolderChildren])

  const openFile = useCallback(async (path: string) => {
    try {
      const content = await invoke<string>('read_file', { path })
      const existingTab = openTabs.find((t) => t.path === path)
      if (existingTab) {
        setActiveTab(path)
        return
      }
      const name = path.split(/[/\\]/).pop() || path
      const newTab: OpenTab = { name, path, content, dirty: false }
      setOpenTabs((prev) => [...prev, newTab])
      setActiveTab(path)
    } catch (e) {
      console.error('Failed to open file:', e)
    }
  }, [openTabs])

  const removeTab = useCallback((path: string) => {
    setOpenTabs((prev) => {
      const filtered = prev.filter((t) => t.path !== path)
      if (activeTab === path) {
        setActiveTab(filtered.length > 0 ? filtered[filtered.length - 1].path : null)
      }
      return filtered
    })
  }, [activeTab])

  const closeTab = useCallback((path: string) => {
    const tab = openTabs.find((t) => t.path === path)
    if (tab?.dirty) {
      setCloseDialogTarget(path)
      setShowCloseDialog(true)
      return
    }
    removeTab(path)
  }, [openTabs, removeTab])

  const saveFile = useCallback(async (tab: OpenTab) => {
    try {
      await invoke('write_file', { path: tab.path, contents: tab.content })
      setOpenTabs((prev) =>
        prev.map((t) => (t.path === tab.path ? { ...t, dirty: false } : t))
      )
    } catch (e) {
      console.error('Failed to save file:', e)
    }
  }, [])

  const saveFileAs = useCallback(async (tab: OpenTab) => {
    try {
      const newPath = await invoke<string | null>('pick_save_file', {
        defaultName: tab.name,
        directory: projectPath || null,
      })
      if (newPath) {
        await invoke('write_file', { path: newPath, contents: tab.content })
        const name = newPath.split(/[/\\]/).pop() || newPath
        setOpenTabs((prev) =>
          prev.map((t) =>
            t.path === tab.path ? { ...t, path: newPath, name, dirty: false } : t
          )
        )
        if (activeTab === tab.path) {
          setActiveTab(newPath)
        }
      }
    } catch (e) {
      console.error('Failed to save file as:', e)
    }
  }, [activeTab, projectPath])

  const saveAll = useCallback(async () => {
    for (const tab of openTabs) {
      if (tab.dirty) {
        await saveFile(tab)
      }
    }
  }, [openTabs, saveFile])

  const confirmProjectSwitch = useCallback(async (saveFirst: boolean, dirPath?: string, create = false) => {
    const target = dirPath ?? pendingProjectPath
    const shouldCreate = dirPath ? create : pendingProjectCreate
    if (saveFirst) {
      await saveAll()
    }
    if (target) {
      if (shouldCreate) {
        await invoke('create_dir_all', { path: target })
      }
      applyProject(target)
    }
    setShowProjectSwitchDialog(false)
    setPendingProjectPath(null)
    setPendingProjectCreate(false)
  }, [pendingProjectPath, pendingProjectCreate, saveAll, applyProject])

  const requestProjectSwitch = useCallback((dirPath: string | null, create = false) => {
    if (!dirPath) return
    if (dirPath === projectPath) {
      loadFileTree(dirPath)
      return
    }
    if (openTabs.some((t) => t.dirty)) {
      setPendingProjectPath(dirPath)
      setPendingProjectCreate(create)
      setShowProjectSwitchDialog(true)
    } else {
      confirmProjectSwitch(false, dirPath, create)
    }
  }, [projectPath, openTabs, loadFileTree, confirmProjectSwitch])

  const handleNewProject = useCallback(async () => {
    // Prevent double submission
    if (isCreatingProject) return

    // Validate project name - only a-z, A-Z, 0-9, _, - allowed
    const name = newProjectName.trim()
    if (!name) {
      setNewProjectError('Project name is required')
      return
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
      setNewProjectError('Project name may only contain a-z, A-Z, 0-9, _, and -')
      return
    }

    setIsCreatingProject(true)
    setNewProjectError('')

    try {
      // Check if xtool is installed
      const xtoolInstalled = await invoke<boolean>('check_xtool_installed')
      if (!xtoolInstalled) {
        setNewProjectError('xtool is not installed. Please install xtool first.')
        setIsCreatingProject(false)
        return
      }

      const parentDir = await invoke<string | null>('pick_folder')
      if (!parentDir) {
        setIsCreatingProject(false)
        return
      }

      // Run xtool new
      const output = await invoke<string>('run_xtool_new', {
        projectName: name,
        parentDir,
      })

      // Wait for "Finished generating project" in output
      if (!output.includes('Finished generating project')) {
        setNewProjectError('Failed to generate project. Check xtool output.')
        setIsCreatingProject(false)
        return
      }

      // Extract project name from output to handle case changes
      const match = output.match(/Finished generating project (\S+)/)
      const finalProjectName = match ? match[1] : name

      const dirPath = `${parentDir.replace(/[/\\]+$/, '')}/${finalProjectName}`
      setShowNewProjectDialog(false)
      setNewProjectName('')
      setIsCreatingProject(false)

      // Open the generated project
      requestProjectSwitch(dirPath, false)
    } catch (e) {
      console.error('Failed to create project:', e)
      setNewProjectError(e instanceof Error ? e.message : 'Failed to create project')
      setIsCreatingProject(false)
    }
  }, [newProjectName, requestProjectSwitch, isCreatingProject])

  const handleOpenProject = useCallback(async () => {
    try {
      const dirPath = await invoke<string | null>('pick_folder')
      requestProjectSwitch(dirPath)
    } catch (e) {
      console.error('Failed to open project:', e)
    }
  }, [requestProjectSwitch])

  const handleConfirmProjectSwitch = useCallback(() => {
    confirmProjectSwitch(false)
  }, [confirmProjectSwitch])

  const handleSaveAllAndSwitch = useCallback(() => {
    confirmProjectSwitch(true)
  }, [confirmProjectSwitch])

  const handleCancelProjectSwitch = useCallback(() => {
    setShowProjectSwitchDialog(false)
    setPendingProjectPath(null)
    setPendingProjectCreate(false)
  }, [])

  const handleNewFile = useCallback(async () => {
    if (!projectPath) {
      return
    }
    try {
      const filePath = await invoke<string | null>('pick_save_file', {
        defaultName: 'untitled',
        directory: projectPath,
      })
      if (filePath) {
        await invoke('write_file', { path: filePath, contents: '' })
        await loadFileTree(projectPath)
        await openFile(filePath)
      }
    } catch (e) {
      console.error('Failed to create new file:', e)
    }
  }, [projectPath, loadFileTree, openFile])

  const handleOpenFile = useCallback(async () => {
    try {
      const filePath = await invoke<string | null>('pick_open_file', {
        directory: projectPath || null,
      })
      if (filePath) {
        await openFile(filePath)
      }
    } catch (e) {
      console.error('Failed to open file:', e)
    }
  }, [projectPath, openFile])

  const handleCloseEditor = useCallback(() => {
    if (activeTab) {
      closeTab(activeTab)
    }
  }, [activeTab, closeTab])

  const handleConfirmClose = useCallback(() => {
    if (closeDialogTarget) {
      removeTab(closeDialogTarget)
    }
    setShowCloseDialog(false)
    setCloseDialogTarget(null)
  }, [closeDialogTarget, removeTab])

  const handleSaveAndClose = useCallback(async () => {
    const tab = openTabs.find((t) => t.path === closeDialogTarget)
    if (tab) {
      await saveFile(tab)
    }
    if (closeDialogTarget) {
      removeTab(closeDialogTarget)
    }
    setShowCloseDialog(false)
    setCloseDialogTarget(null)
  }, [closeDialogTarget, openTabs, saveFile, removeTab])

  const handleCancelClose = useCallback(() => {
    setShowCloseDialog(false)
    setCloseDialogTarget(null)
  }, [])

  const handleContextMenu = useCallback((e: React.MouseEvent, node: FileNode) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      target: node.kind === 'folder'
        ? { type: 'folder', path: node.path, name: node.name, expanded: node.expanded }
        : { type: 'file', path: node.path, name: node.name }
    })
  }, [])

  const handleEditorContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      target: { type: 'editor' }
    })
  }, [])

  const handleGlobalContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      target: { type: 'editor' }
    })
  }, [])

  const handleDeleteFile = useCallback(async (path: string) => {
    try {
      await invoke('remove_file', { path })
      await loadFileTree(projectPath || '')
      setOpenTabs((prev) => prev.filter((t) => t.path !== path))
      if (activeTab === path) {
        setActiveTab(null)
      }
    } catch (e) {
      console.error('Failed to delete file:', e)
    }
    setContextMenu(null)
  }, [projectPath, loadFileTree, activeTab])

  const [showRenameDialog, setShowRenameDialog] = useState(false)
  const [renameDialogTarget, setRenameDialogTarget] = useState<{ path: string; name: string } | null>(null)
  const [newFileName, setNewFileName] = useState('')

  const handleRenameFile = useCallback(async (path: string, name: string) => {
    setRenameDialogTarget({ path, name })
    setNewFileName(name)
    setShowRenameDialog(true)
    setContextMenu(null)
  }, [])

  const handleConfirmRename = useCallback(async () => {
    if (renameDialogTarget && newFileName.trim() && newFileName !== renameDialogTarget.name) {
      try {
        const newPath = renameDialogTarget.path.replace(/[^/\\]+$/, newFileName)
        await invoke('rename_file', { oldPath: renameDialogTarget.path, newPath })
        await loadFileTree(projectPath || '')
        setOpenTabs((prev) =>
          prev.map((t) => (t.path === renameDialogTarget.path ? { ...t, path: newPath, name: newFileName } : t))
        )
        if (activeTab === renameDialogTarget.path) {
          setActiveTab(newPath)
        }
      } catch (e) {
        console.error('Failed to rename file:', e)
      }
    }
    setShowRenameDialog(false)
    setRenameDialogTarget(null)
    setNewFileName('')
  }, [renameDialogTarget, newFileName, projectPath, loadFileTree, activeTab])

  const handleCancelRename = useCallback(() => {
    setShowRenameDialog(false)
    setRenameDialogTarget(null)
    setNewFileName('')
  }, [])

  const handleStartTerminal = useCallback(async () => {
    if (!projectPath) return
    try {
      await invoke('start_terminal', { projectPath })
      setIsTerminalRunning(true)
    } catch (e) {
      console.error('Failed to start terminal:', e)
    }
  }, [projectPath])

  const handleStopTerminal = useCallback(async () => {
    try {
      await invoke('stop_terminal')
      setIsTerminalRunning(false)
      setBuildStatus('idle')
    } catch (e) {
      console.error('Failed to stop terminal:', e)
    }
  }, [])

  const handleSendCommand = useCallback(async () => {
    if (!terminalInput.trim()) return
    try {
      await invoke('send_terminal_command', { command: terminalInput })
      setTerminalOutput((prev) => [...prev, `$ ${terminalInput}`])
      setTerminalInput('')
    } catch (e) {
      console.error('Failed to send command:', e)
    }
  }, [terminalInput])

  const handleBuild = useCallback(async () => {
    const buildCmd = 'xtool dev build --ipa'
    setTerminalOutput((prev) => [...prev, `$ ${buildCmd}`])
    setBuildStatus('building')
    try {
      await invoke('send_terminal_command', { command: buildCmd })
    } catch (e) {
      console.error('Failed to send build command:', e)
      setBuildStatus('failed')
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        const tab = openTabs.find((t) => t.path === activeTab)
        if (tab) {
          saveFile(tab)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeTab, openTabs, saveFile])

  // Listen for terminal output
  useEffect(() => {
    let unlisten: (() => void) | null = null

    const setupListeners = async () => {
      try {
        unlisten = await listen('terminal-output', (event) => {
          const { line } = event.payload as { line: string; type: string }
          setTerminalOutput((prev) => [...prev, line])

          // Check for build completion
          if (line.includes('Wrote to') && line.includes('.ipa')) {
            setBuildStatus('completed')
            setIsTerminalRunning(false)
          }
        })

        await listen('terminal-exited', () => {
          setIsTerminalRunning(false)
          if (buildStatus === 'building') {
            setBuildStatus('failed')
          }
        })
      } catch (e) {
        console.error('Failed to setup terminal listeners:', e)
      }
    }

    setupListeners()

    return () => {
      unlisten?.()
    }
  }, [buildStatus])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('.menu-bar')) {
        setMenuDropdown(null)
      }
      setContextMenu(null)
    }
    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [])


  const activeTabData = openTabs.find((t) => t.path === activeTab)

  return {
    activeTabData, isDarkMode, setIsDarkMode, projectPath, fileTree, openTabs, activeTab, setActiveTab, cursor, setCursor,
    menuDropdown, setMenuDropdown, showNewProjectDialog, setShowNewProjectDialog, newProjectName,
    setNewProjectName, newProjectError, setNewProjectError, showCloseDialog, closeDialogTarget,
    contextMenu, setContextMenu, showProjectSwitchDialog, isCreatingProject, terminalOutput,
    isTerminalRunning, buildStatus, terminalInput, setTerminalInput, setOpenTabs, showRenameDialog, newFileName, setNewFileName,
    loadFileTree, applyProject, loadFolderChildren, toggleFolder, openFile, removeTab, closeTab,
    saveFile, saveFileAs, saveAll, requestProjectSwitch, handleNewProject, handleOpenProject,
    handleConfirmProjectSwitch, handleSaveAllAndSwitch, handleCancelProjectSwitch, handleNewFile,
    handleOpenFile, handleCloseEditor, handleConfirmClose, handleSaveAndClose, handleCancelClose,
    handleContextMenu, handleEditorContextMenu, handleGlobalContextMenu, handleDeleteFile,
    handleRenameFile, handleConfirmRename, handleCancelRename, handleStartTerminal, handleStopTerminal,
    handleSendCommand, handleBuild
  }
}
