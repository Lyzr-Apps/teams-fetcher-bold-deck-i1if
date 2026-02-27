'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { HiMagnifyingGlass, HiPaperAirplane, HiSquares2X2, HiChartBar, HiSignal } from 'react-icons/hi2'

import ChatExplorer from './sections/ChatExplorer'
import Messaging from './sections/Messaging'
import WorkspaceManager from './sections/WorkspaceManager'
import Analytics from './sections/Analytics'

// ErrorBoundary class component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

type TabKey = 'chat' | 'messaging' | 'workspace' | 'analytics'

interface NavItem {
  key: TabKey
  label: string
  icon: React.ComponentType<{ className?: string }>
  agentName: string
  agentId: string
}

const NAV_ITEMS: NavItem[] = [
  { key: 'chat', label: 'Chat Explorer', icon: HiMagnifyingGlass, agentName: 'Chat Search & Analysis', agentId: '69a1a95c943cd9a49e6408cf' },
  { key: 'messaging', label: 'Messaging', icon: HiPaperAirplane, agentName: 'Messaging Agent', agentId: '69a1a980fcc35a3ce8368681' },
  { key: 'workspace', label: 'Workspace', icon: HiSquares2X2, agentName: 'Workspace Management', agentId: '69a1a9816688d7fdfe29ff96' },
  { key: 'analytics', label: 'Analytics', icon: HiChartBar, agentName: 'Analytics Agent', agentId: '69a1a98263cead3f400eb189' },
]

export default function Page() {
  const [activeTab, setActiveTab] = useState<TabKey>('chat')
  const [showSample, setShowSample] = useState(false)
  const [showAgentInfo, setShowAgentInfo] = useState(false)

  return (
    <ErrorBoundary>
      <div className="min-h-screen h-screen bg-background text-foreground flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex-shrink-0 h-12 border-b border-border flex items-center justify-between px-4 bg-card">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 bg-[hsl(212,96%,57%)] flex items-center justify-center">
                <HiSquares2X2 className="h-4 w-4 text-white" />
              </div>
              <h1 className="text-sm font-semibold tracking-tight">Teams Command Center</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="sample-toggle"
                checked={showSample}
                onCheckedChange={setShowSample}
                className="scale-75"
              />
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                Sample Data
              </Label>
            </div>
            <Separator orientation="vertical" className="h-5" />
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-muted-foreground">Connected</span>
            </div>
          </div>
        </header>

        <div className="flex flex-1 min-h-0">
          {/* Sidebar */}
          <aside className="w-48 border-r border-border bg-[hsl(var(--sidebar-background))] flex flex-col shrink-0">
            <nav className="flex-1 py-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.key
                return (
                  <button
                    key={item.key}
                    onClick={() => setActiveTab(item.key)}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors text-left',
                      isActive
                        ? 'bg-[hsl(var(--sidebar-accent))] text-[hsl(var(--sidebar-primary))] font-medium border-r-2 border-[hsl(var(--sidebar-primary))]'
                        : 'text-[hsl(var(--sidebar-foreground))] hover:bg-[hsl(var(--sidebar-accent))] opacity-70 hover:opacity-100'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                )
              })}
            </nav>

            <div className="border-t border-border p-3">
              <button
                onClick={() => setShowAgentInfo(!showAgentInfo)}
                className="w-full flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <HiSignal className="h-3.5 w-3.5" />
                <span>Agent Status</span>
              </button>
              {showAgentInfo && (
                <div className="mt-2 space-y-1.5">
                  {NAV_ITEMS.map((item) => (
                    <div key={item.key} className="flex items-center gap-1.5">
                      <span className={cn('h-1.5 w-1.5 rounded-full', activeTab === item.key ? 'bg-[hsl(var(--sidebar-primary))]' : 'bg-green-500/50')} />
                      <span className="text-[10px] text-muted-foreground truncate">{item.agentName}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-h-0 overflow-hidden">
            {activeTab === 'chat' && <ChatExplorer showSample={showSample} />}
            {activeTab === 'messaging' && <Messaging showSample={showSample} />}
            {activeTab === 'workspace' && <WorkspaceManager showSample={showSample} />}
            {activeTab === 'analytics' && <Analytics showSample={showSample} />}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
