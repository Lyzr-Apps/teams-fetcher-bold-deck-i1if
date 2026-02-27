'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { HiMagnifyingGlass, HiChatBubbleLeftRight, HiUser, HiClock, HiHashtag } from 'react-icons/hi2'

const AGENT_ID = '69a1a95c943cd9a49e6408cf'

interface ChatResult {
  chat_id?: string
  topic?: string
  preview?: string
  participants?: string
  timestamp?: string
  channel?: string
  type?: string
}

interface ChatExplorerProps {
  showSample: boolean
}

const SAMPLE_RESULTS: ChatResult[] = [
  { chat_id: 'chat-001', topic: 'Q4 Budget Review', preview: 'Let me share the updated financials for Q4. The numbers look strong across all departments...', participants: 'Sarah Chen, Mike Johnson, Lisa Wang', timestamp: '2024-01-15 14:30', channel: 'Finance Team', type: 'channel' },
  { chat_id: 'chat-002', topic: 'Sprint Planning - Backend', preview: 'We need to prioritize the API refactoring task. The current endpoints are causing performance issues...', participants: 'Alex Kumar, Dev Team', timestamp: '2024-01-15 10:15', channel: 'Engineering', type: 'channel' },
  { chat_id: 'chat-003', topic: 'Client Onboarding Update', preview: 'The Acme Corp onboarding is progressing well. They completed their first integration milestone yesterday.', participants: 'Rachel Kim, Tom Nguyen', timestamp: '2024-01-14 16:45', channel: 'Sales', type: 'chat' },
  { chat_id: 'chat-004', topic: 'Design System v2 Discussion', preview: 'Here are the proposed changes to our component library. The new color tokens are more accessible...', participants: 'Jamie Lee, UX Team', timestamp: '2024-01-14 09:00', channel: 'Design', type: 'channel' },
  { chat_id: 'chat-005', topic: 'Incident Postmortem', preview: 'Root cause analysis shows the outage was caused by a misconfigured load balancer. Here are the action items...', participants: 'Carlos Rivera, SRE Team', timestamp: '2024-01-13 11:30', channel: 'Ops', type: 'channel' },
]

export default function ChatExplorer({ showSample }: ChatExplorerProps) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<ChatResult[]>([])
  const [summary, setSummary] = useState<string | null>(null)
  const [totalResults, setTotalResults] = useState(0)
  const [searchQuery, setSearchQuery] = useState<string | null>(null)
  const [selectedChat, setSelectedChat] = useState<ChatResult | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async () => {
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setSelectedChat(null)
    setHasSearched(true)
    try {
      const result = await callAIAgent(`Search Teams chats for: ${query}`, AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        setSummary(data?.summary ?? null)
        setResults(Array.isArray(data?.results) ? data.results : [])
        setTotalResults(data?.total_results ?? 0)
        setSearchQuery(data?.search_query ?? query)
      } else {
        setError(result?.error ?? 'Search failed. Please try again.')
      }
    } catch (e) {
      setError('An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const displayResults = showSample && !hasSearched ? SAMPLE_RESULTS : results
  const displaySummary = showSample && !hasSearched ? 'Found 5 relevant conversations matching your criteria across multiple channels.' : summary
  const displayTotal = showSample && !hasSearched ? 5 : totalResults

  return (
    <div className="flex flex-col h-full gap-3 p-4">
      <div className="flex-shrink-0">
        <h2 className="text-lg font-semibold mb-3">Chat Explorer</h2>
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search your Teams chats..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-9 bg-input border-border"
            />
          </div>
          <Button onClick={handleSearch} disabled={loading || !query.trim()} className="shrink-0">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Searching
              </span>
            ) : 'Search Chats'}
          </Button>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">Date Range</Badge>
          <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">Participant</Badge>
          <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">Channel</Badge>
          <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">Chat Type</Badge>
        </div>
      </div>

      {error && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-3">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={handleSearch} className="mt-2">Retry</Button>
          </CardContent>
        </Card>
      )}

      {loading && (
        <div className="space-y-3 flex-1">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && displayResults.length === 0 && !error && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <HiChatBubbleLeftRight className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">Search your Teams conversations</p>
            <p className="text-xs mt-1">Enter keywords to find chats, messages, and threads</p>
          </div>
        </div>
      )}

      {!loading && displayResults.length > 0 && (
        <div className="flex-1 flex flex-col min-h-0">
          {displaySummary && (
            <div className="flex-shrink-0 mb-3">
              <Card className="bg-accent/30">
                <CardContent className="p-3">
                  <p className="text-xs text-muted-foreground mb-1">
                    {displayTotal > 0 ? `${displayTotal} results found` : 'Search results'}
                    {searchQuery ? ` for "${searchQuery}"` : ''}
                  </p>
                  <p className="text-sm">{displaySummary}</p>
                </CardContent>
              </Card>
            </div>
          )}
          <div className="flex gap-3 flex-1 min-h-0">
            <ScrollArea className="flex-1">
              <div className="space-y-2 pr-2">
                {displayResults.map((item, idx) => (
                  <Card
                    key={item?.chat_id ?? idx}
                    className={cn(
                      'cursor-pointer transition-all duration-200 hover:bg-accent/40',
                      selectedChat?.chat_id === item?.chat_id && 'ring-1 ring-ring bg-accent/30'
                    )}
                    onClick={() => setSelectedChat(item)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className="text-sm font-medium truncate flex-1">{item?.topic ?? 'Untitled'}</h4>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item?.type && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              {item.type}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{item?.preview ?? ''}</p>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        {item?.channel && (
                          <span className="flex items-center gap-1">
                            <HiHashtag className="h-3 w-3" />
                            {item.channel}
                          </span>
                        )}
                        {item?.participants && (
                          <span className="flex items-center gap-1 truncate">
                            <HiUser className="h-3 w-3 shrink-0" />
                            <span className="truncate">{item.participants}</span>
                          </span>
                        )}
                        {item?.timestamp && (
                          <span className="flex items-center gap-1 shrink-0">
                            <HiClock className="h-3 w-3" />
                            {item.timestamp}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>

            {selectedChat && (
              <Card className="w-72 shrink-0 flex flex-col">
                <CardHeader className="p-3 pb-2">
                  <CardTitle className="text-sm">Chat Details</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 space-y-3 text-xs">
                  <div>
                    <span className="text-muted-foreground block mb-0.5">Topic</span>
                    <span className="font-medium">{selectedChat?.topic ?? 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block mb-0.5">Preview</span>
                    <span>{selectedChat?.preview ?? 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block mb-0.5">Participants</span>
                    <span>{selectedChat?.participants ?? 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block mb-0.5">Channel</span>
                    <Badge variant="outline" className="text-[10px]">{selectedChat?.channel ?? 'N/A'}</Badge>
                  </div>
                  <div className="flex gap-3">
                    <div>
                      <span className="text-muted-foreground block mb-0.5">Type</span>
                      <Badge variant="secondary" className="text-[10px]">{selectedChat?.type ?? 'N/A'}</Badge>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-0.5">Time</span>
                      <span>{selectedChat?.timestamp ?? 'N/A'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
