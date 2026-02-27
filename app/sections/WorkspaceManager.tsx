'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { HiPlus, HiArrowPath, HiUserGroup, HiHashtag, HiUsers } from 'react-icons/hi2'

const AGENT_ID = '69a1a9816688d7fdfe29ff96'

interface Team {
  team_id?: string
  name?: string
  description?: string
  member_count?: string
}

interface Channel {
  channel_id?: string
  name?: string
  team_name?: string
  type?: string
}

interface Member {
  member_id?: string
  name?: string
  role?: string
  email?: string
}

interface WorkspaceManagerProps {
  showSample: boolean
}

const SAMPLE_TEAMS: Team[] = [
  { team_id: 'team-001', name: 'Engineering', description: 'Core engineering team for product development', member_count: '24' },
  { team_id: 'team-002', name: 'Marketing', description: 'Brand, content, and growth marketing', member_count: '12' },
  { team_id: 'team-003', name: 'Sales', description: 'Enterprise and mid-market sales', member_count: '18' },
  { team_id: 'team-004', name: 'Design', description: 'Product design and UX research', member_count: '8' },
]

const SAMPLE_CHANNELS: Channel[] = [
  { channel_id: 'ch-001', name: 'General', team_name: 'Engineering', type: 'standard' },
  { channel_id: 'ch-002', name: 'Backend', team_name: 'Engineering', type: 'standard' },
  { channel_id: 'ch-003', name: 'Frontend', team_name: 'Engineering', type: 'standard' },
  { channel_id: 'ch-004', name: 'Campaigns', team_name: 'Marketing', type: 'private' },
  { channel_id: 'ch-005', name: 'Leads', team_name: 'Sales', type: 'standard' },
]

const SAMPLE_MEMBERS: Member[] = [
  { member_id: 'mem-001', name: 'Sarah Chen', role: 'Owner', email: 'sarah.chen@company.com' },
  { member_id: 'mem-002', name: 'Mike Johnson', role: 'Member', email: 'mike.j@company.com' },
  { member_id: 'mem-003', name: 'Lisa Wang', role: 'Member', email: 'lisa.w@company.com' },
  { member_id: 'mem-004', name: 'Alex Kumar', role: 'Owner', email: 'alex.k@company.com' },
  { member_id: 'mem-005', name: 'Rachel Kim', role: 'Guest', email: 'rachel.k@partner.com' },
]

export default function WorkspaceManager({ showSample }: WorkspaceManagerProps) {
  const [activeTab, setActiveTab] = useState('teams')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [teams, setTeams] = useState<Team[]>([])
  const [channels, setChannels] = useState<Channel[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [status, setStatus] = useState<string | null>(null)
  const [newChannelInfo, setNewChannelInfo] = useState<string | null>(null)
  const [hasFetched, setHasFetched] = useState(false)

  const [createForm, setCreateForm] = useState({
    teamId: '',
    channelName: '',
    description: '',
  })
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const handleRefresh = async (action?: string) => {
    const actionStr = action ?? (activeTab === 'teams' ? 'list_teams' : activeTab === 'channels' ? 'list_channels' : 'list_members')
    setLoading(true)
    setError(null)
    setHasFetched(true)
    try {
      const result = await callAIAgent(`Perform workspace action: ${actionStr}. List all ${activeTab} in my Teams workspace.`, AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        setTeams(Array.isArray(data?.teams) ? data.teams : [])
        setChannels(Array.isArray(data?.channels) ? data.channels : [])
        setMembers(Array.isArray(data?.members) ? data.members : [])
        setStatus(data?.status ?? null)
        setNewChannelInfo(data?.new_channel ?? null)
      } else {
        setError(result?.error ?? 'Failed to refresh workspace data.')
      }
    } catch (e) {
      setError('An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateChannel = async () => {
    if (!createForm.teamId.trim() || !createForm.channelName.trim()) return
    setCreating(true)
    setCreateError(null)
    try {
      const result = await callAIAgent(
        `Create a new channel in team ${createForm.teamId}. Channel name: ${createForm.channelName}. Description: ${createForm.description || 'No description'}`,
        AGENT_ID
      )
      if (result.success) {
        const data = result?.response?.result
        setNewChannelInfo(data?.new_channel ?? 'Channel created successfully')
        setStatus(data?.status ?? 'success')
        setSheetOpen(false)
        setCreateForm({ teamId: '', channelName: '', description: '' })
        handleRefresh('list_channels')
      } else {
        setCreateError(result?.error ?? 'Failed to create channel.')
      }
    } catch (e) {
      setCreateError('An unexpected error occurred.')
    } finally {
      setCreating(false)
    }
  }

  const displayTeams = showSample && !hasFetched ? SAMPLE_TEAMS : teams
  const displayChannels = showSample && !hasFetched ? SAMPLE_CHANNELS : channels
  const displayMembers = showSample && !hasFetched ? SAMPLE_MEMBERS : members

  return (
    <div className="flex flex-col h-full gap-3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Workspace Manager</h2>
        <div className="flex gap-2">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <HiPlus className="h-3.5 w-3.5" />
                Create Channel
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-card border-border">
              <SheetHeader>
                <SheetTitle>Create New Channel</SheetTitle>
              </SheetHeader>
              <div className="space-y-4 mt-6">
                <div>
                  <Label className="text-sm">Team ID *</Label>
                  <Input
                    placeholder="Enter the team ID"
                    value={createForm.teamId}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, teamId: e.target.value }))}
                    className="mt-1 bg-input border-border"
                  />
                </div>
                <div>
                  <Label className="text-sm">Channel Name *</Label>
                  <Input
                    placeholder="e.g. project-alpha"
                    value={createForm.channelName}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, channelName: e.target.value }))}
                    className="mt-1 bg-input border-border"
                  />
                </div>
                <div>
                  <Label className="text-sm">Description</Label>
                  <Textarea
                    placeholder="Channel description (optional)"
                    value={createForm.description}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, description: e.target.value }))}
                    className="mt-1 bg-input border-border"
                    rows={3}
                  />
                </div>
                {createError && (
                  <p className="text-sm text-destructive">{createError}</p>
                )}
                {newChannelInfo && status === 'success' && (
                  <p className="text-sm text-green-500">{newChannelInfo}</p>
                )}
                <Button
                  onClick={handleCreateChannel}
                  disabled={creating || !createForm.teamId.trim() || !createForm.channelName.trim()}
                  className="w-full"
                >
                  {creating ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Creating...
                    </span>
                  ) : 'Create Channel'}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          <Button variant="outline" size="sm" onClick={() => handleRefresh()} disabled={loading} className="gap-1.5 text-xs">
            <HiArrowPath className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-3">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={() => handleRefresh()} className="mt-2">Retry</Button>
          </CardContent>
        </Card>
      )}

      {status && !error && (
        <div className="text-xs text-muted-foreground">{status}</div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
        <TabsList className="bg-secondary/50 shrink-0">
          <TabsTrigger value="teams" className="gap-1.5 text-xs">
            <HiUserGroup className="h-3.5 w-3.5" />
            Teams
          </TabsTrigger>
          <TabsTrigger value="channels" className="gap-1.5 text-xs">
            <HiHashtag className="h-3.5 w-3.5" />
            Channels
          </TabsTrigger>
          <TabsTrigger value="members" className="gap-1.5 text-xs">
            <HiUsers className="h-3.5 w-3.5" />
            Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="teams" className="flex-1 min-h-0 mt-3">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : displayTeams.length > 0 ? (
            <ScrollArea className="h-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Name</TableHead>
                    <TableHead className="text-xs">Description</TableHead>
                    <TableHead className="text-xs text-right">Members</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayTeams.map((team, idx) => (
                    <TableRow key={team?.team_id ?? idx}>
                      <TableCell className="text-sm font-medium">{team?.name ?? 'N/A'}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-xs truncate">{team?.description ?? 'N/A'}</TableCell>
                      <TableCell className="text-sm text-right">
                        <Badge variant="secondary" className="text-xs">{team?.member_count ?? '0'}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          ) : (
            <div className="flex items-center justify-center h-40 text-muted-foreground">
              <div className="text-center">
                <HiUserGroup className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No teams data yet</p>
                <p className="text-xs mt-1">Click Refresh to load your workspace teams</p>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="channels" className="flex-1 min-h-0 mt-3">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : displayChannels.length > 0 ? (
            <ScrollArea className="h-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Name</TableHead>
                    <TableHead className="text-xs">Team</TableHead>
                    <TableHead className="text-xs">Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayChannels.map((ch, idx) => (
                    <TableRow key={ch?.channel_id ?? idx}>
                      <TableCell className="text-sm font-medium">{ch?.name ?? 'N/A'}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{ch?.team_name ?? 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant={ch?.type === 'private' ? 'destructive' : 'secondary'} className="text-xs">
                          {ch?.type ?? 'standard'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          ) : (
            <div className="flex items-center justify-center h-40 text-muted-foreground">
              <div className="text-center">
                <HiHashtag className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No channels data yet</p>
                <p className="text-xs mt-1">Click Refresh to load your workspace channels</p>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="members" className="flex-1 min-h-0 mt-3">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : displayMembers.length > 0 ? (
            <ScrollArea className="h-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Name</TableHead>
                    <TableHead className="text-xs">Role</TableHead>
                    <TableHead className="text-xs">Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayMembers.map((mem, idx) => (
                    <TableRow key={mem?.member_id ?? idx}>
                      <TableCell className="text-sm font-medium">{mem?.name ?? 'N/A'}</TableCell>
                      <TableCell>
                        <Badge
                          variant={mem?.role === 'Owner' ? 'default' : mem?.role === 'Guest' ? 'outline' : 'secondary'}
                          className="text-xs"
                        >
                          {mem?.role ?? 'Member'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{mem?.email ?? 'N/A'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          ) : (
            <div className="flex items-center justify-center h-40 text-muted-foreground">
              <div className="text-center">
                <HiUsers className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No members data yet</p>
                <p className="text-xs mt-1">Click Refresh to load your workspace members</p>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
