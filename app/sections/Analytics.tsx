'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { HiChartBar, HiChatBubbleLeftRight, HiHashtag, HiUsers, HiUserGroup, HiLightBulb, HiArrowPath } from 'react-icons/hi2'

const AGENT_ID = '69a1a98263cead3f400eb189'

interface AnalyticsStats {
  total_chats?: string
  active_channels?: string
  total_members?: string
  total_teams?: string
}

interface TopChannel {
  name?: string
  message_count?: string
  member_count?: string
  activity_level?: string
}

interface AnalyticsProps {
  showSample: boolean
}

const SAMPLE_STATS: AnalyticsStats = {
  total_chats: '1,247',
  active_channels: '34',
  total_members: '156',
  total_teams: '8',
}

const SAMPLE_CHANNELS: TopChannel[] = [
  { name: 'General', message_count: '342', member_count: '156', activity_level: 'high' },
  { name: 'Engineering', message_count: '289', member_count: '24', activity_level: 'high' },
  { name: 'Sales Updates', message_count: '178', member_count: '18', activity_level: 'medium' },
  { name: 'Design Reviews', message_count: '124', member_count: '8', activity_level: 'medium' },
  { name: 'Marketing', message_count: '96', member_count: '12', activity_level: 'low' },
]

const SAMPLE_INSIGHTS: string[] = [
  'Engineering team shows 23% higher message volume compared to last month',
  'Peak communication hours are between 10 AM - 12 PM across all teams',
  'Private channels account for 18% of total messaging activity',
  'Cross-team collaboration increased by 15% this quarter',
  'Average response time in support channels improved to 4.2 minutes',
]

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function getActivityColor(level?: string) {
  switch (level?.toLowerCase()) {
    case 'high': return 'text-green-400'
    case 'medium': return 'text-yellow-400'
    case 'low': return 'text-red-400'
    default: return 'text-muted-foreground'
  }
}

function getActivityProgress(level?: string) {
  switch (level?.toLowerCase()) {
    case 'high': return 85
    case 'medium': return 55
    case 'low': return 25
    default: return 10
  }
}

export default function Analytics({ showSample }: AnalyticsProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reportTitle, setReportTitle] = useState<string | null>(null)
  const [generatedAt, setGeneratedAt] = useState<string | null>(null)
  const [stats, setStats] = useState<AnalyticsStats | null>(null)
  const [topChannels, setTopChannels] = useState<TopChannel[]>([])
  const [insights, setInsights] = useState<string[]>([])
  const [summary, setSummary] = useState<string | null>(null)
  const [hasGenerated, setHasGenerated] = useState(false)

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    setHasGenerated(true)
    try {
      const result = await callAIAgent('Generate a comprehensive analytics report for my Teams workspace. Include stats, top channels, and insights.', AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        setReportTitle(data?.report_title ?? null)
        setGeneratedAt(data?.generated_at ?? null)
        setStats(data?.stats ?? null)
        setTopChannels(Array.isArray(data?.top_channels) ? data.top_channels : [])
        setInsights(Array.isArray(data?.insights) ? data.insights : [])
        setSummary(data?.summary ?? null)
      } else {
        setError(result?.error ?? 'Failed to generate analytics report.')
      }
    } catch (e) {
      setError('An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const displayStats = showSample && !hasGenerated ? SAMPLE_STATS : stats
  const displayChannels = showSample && !hasGenerated ? SAMPLE_CHANNELS : topChannels
  const displayInsights = showSample && !hasGenerated ? SAMPLE_INSIGHTS : insights
  const displayTitle = showSample && !hasGenerated ? 'Teams Workspace Analytics Report' : reportTitle
  const displayGenAt = showSample && !hasGenerated ? 'January 15, 2024 at 3:00 PM' : generatedAt
  const displaySummary = showSample && !hasGenerated ? 'Your Teams workspace shows healthy communication patterns with strong engagement across engineering and sales teams. Cross-team collaboration is trending upward.' : summary

  const statCards = [
    { label: 'Total Chats', value: displayStats?.total_chats ?? '--', icon: HiChatBubbleLeftRight, color: 'text-blue-400' },
    { label: 'Active Channels', value: displayStats?.active_channels ?? '--', icon: HiHashtag, color: 'text-green-400' },
    { label: 'Total Members', value: displayStats?.total_members ?? '--', icon: HiUsers, color: 'text-purple-400' },
    { label: 'Total Teams', value: displayStats?.total_teams ?? '--', icon: HiUserGroup, color: 'text-orange-400' },
  ]

  return (
    <div className="flex flex-col h-full gap-3 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{displayTitle ?? 'Analytics'}</h2>
          {displayGenAt && (
            <p className="text-xs text-muted-foreground mt-0.5">Generated: {displayGenAt}</p>
          )}
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="gap-1.5">
          {loading ? (
            <>
              <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <HiArrowPath className="h-4 w-4" />
              Generate Report
            </>
          )}
        </Button>
      </div>

      {error && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-3">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={handleGenerate} className="mt-2">Retry</Button>
          </CardContent>
        </Card>
      )}

      {loading && (
        <div className="space-y-3 flex-1">
          <div className="grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-3 w-24" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Card><CardContent className="p-4"><Skeleton className="h-40 w-full" /></CardContent></Card>
            <Card><CardContent className="p-4"><Skeleton className="h-40 w-full" /></CardContent></Card>
          </div>
        </div>
      )}

      {!loading && !displayStats && !error && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <HiChartBar className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">Generate your analytics report</p>
            <p className="text-xs mt-1">Click the button above to compile workspace insights</p>
          </div>
        </div>
      )}

      {!loading && displayStats && (
        <ScrollArea className="flex-1">
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-3">
              {statCards.map((card, idx) => {
                const Icon = card.icon
                return (
                  <Card key={idx}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Icon className={cn('h-5 w-5', card.color)} />
                      </div>
                      <p className="text-2xl font-bold font-mono">{card.value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{card.label}</p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardHeader className="p-3 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <HiChartBar className="h-4 w-4 text-blue-400" />
                    Top Channels
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <div className="space-y-3">
                    {displayChannels.map((ch, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{ch?.name ?? 'Unknown'}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{ch?.message_count ?? '0'} msgs</span>
                            <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0', getActivityColor(ch?.activity_level))}>
                              {ch?.activity_level ?? 'unknown'}
                            </Badge>
                          </div>
                        </div>
                        <Progress value={getActivityProgress(ch?.activity_level)} className="h-1.5" />
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <HiUsers className="h-3 w-3" />
                          {ch?.member_count ?? '0'} members
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="p-3 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <HiLightBulb className="h-4 w-4 text-yellow-400" />
                    Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <div className="space-y-2">
                    {displayInsights.map((insight, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-sm">
                        <span className="h-5 w-5 bg-accent flex items-center justify-center shrink-0 text-xs font-mono text-muted-foreground">{idx + 1}</span>
                        <span className="text-muted-foreground">{insight ?? ''}</span>
                      </div>
                    ))}
                    {displayInsights.length === 0 && (
                      <p className="text-xs text-muted-foreground">No insights available yet.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {displaySummary && (
              <Card>
                <CardHeader className="p-3 pb-2">
                  <CardTitle className="text-sm">Summary</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  {renderMarkdown(displaySummary)}
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
