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
import { HiPaperAirplane, HiCheckCircle, HiXCircle, HiClock } from 'react-icons/hi2'

const AGENT_ID = '69a1a980fcc35a3ce8368681'

interface MessageStatus {
  status?: string
  message_sent?: string
  destination?: string
  destination_type?: string
  timestamp?: string
  error_message?: string
}

interface RecentDest {
  name: string
  type: string
}

interface MessagingProps {
  showSample: boolean
}

const SAMPLE_HISTORY: MessageStatus[] = [
  { status: 'success', message_sent: 'The weekly standup notes have been shared.', destination: 'Engineering', destination_type: 'channel', timestamp: '2024-01-15 14:30' },
  { status: 'success', message_sent: 'Please review the attached design specs.', destination: 'Design Team', destination_type: 'channel', timestamp: '2024-01-15 10:00' },
  { status: 'error', message_sent: 'Unable to deliver message.', destination: 'External Partners', destination_type: 'channel', timestamp: '2024-01-14 16:00', error_message: 'Channel not found or access denied.' },
]

export default function Messaging({ showSample }: MessagingProps) {
  const [formData, setFormData] = useState({
    destinationType: 'channel' as 'channel' | 'chat',
    teamId: '',
    channelId: '',
    chatId: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState<MessageStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<MessageStatus[]>([])
  const [recentDests, setRecentDests] = useState<RecentDest[]>([
    { name: 'General', type: 'channel' },
    { name: 'Engineering', type: 'channel' },
    { name: 'Design Team', type: 'channel' },
  ])

  const handleSend = async () => {
    if (!formData.message.trim()) return
    setLoading(true)
    setError(null)
    setStatusMsg(null)
    try {
      let msg = ''
      if (formData.destinationType === 'channel') {
        msg = `Send a message to the Teams channel. Team ID: ${formData.teamId}, Channel ID: ${formData.channelId}. Message: ${formData.message}`
      } else {
        msg = `Send a message to Teams chat. Chat ID: ${formData.chatId}. Message: ${formData.message}`
      }
      const result = await callAIAgent(msg, AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        const msgStatus: MessageStatus = {
          status: data?.status ?? 'unknown',
          message_sent: data?.message_sent ?? formData.message,
          destination: data?.destination ?? (formData.destinationType === 'channel' ? formData.channelId : formData.chatId),
          destination_type: data?.destination_type ?? formData.destinationType,
          timestamp: data?.timestamp ?? new Date().toLocaleString(),
          error_message: data?.error_message,
        }
        setStatusMsg(msgStatus)
        setHistory((prev) => [msgStatus, ...prev])
        if (msgStatus.status === 'success') {
          setFormData((prev) => ({ ...prev, message: '' }))
        }
      } else {
        setError(result?.error ?? 'Failed to send message.')
      }
    } catch (e) {
      setError('An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const displayHistory = showSample && history.length === 0 ? SAMPLE_HISTORY : history

  return (
    <div className="flex flex-col h-full gap-3 p-4">
      <h2 className="text-lg font-semibold">Messaging</h2>
      <div className="flex gap-3 flex-1 min-h-0">
        <div className="w-56 shrink-0 flex flex-col gap-3">
          <Card className="flex-shrink-0">
            <CardHeader className="p-3 pb-2">
              <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Destination Type</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <div className="flex gap-1">
                <Button
                  variant={formData.destinationType === 'channel' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => setFormData((prev) => ({ ...prev, destinationType: 'channel' }))}
                >
                  Channel
                </Button>
                <Button
                  variant={formData.destinationType === 'chat' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => setFormData((prev) => ({ ...prev, destinationType: 'chat' }))}
                >
                  Chat
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-shrink-0">
            <CardHeader className="p-3 pb-2">
              <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">
                {formData.destinationType === 'channel' ? 'Channel Info' : 'Chat Info'}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 space-y-2">
              {formData.destinationType === 'channel' ? (
                <>
                  <div>
                    <Label className="text-xs">Team ID</Label>
                    <Input
                      placeholder="Enter team ID"
                      value={formData.teamId}
                      onChange={(e) => setFormData((prev) => ({ ...prev, teamId: e.target.value }))}
                      className="mt-1 bg-input border-border text-xs h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Channel ID</Label>
                    <Input
                      placeholder="Enter channel ID"
                      value={formData.channelId}
                      onChange={(e) => setFormData((prev) => ({ ...prev, channelId: e.target.value }))}
                      className="mt-1 bg-input border-border text-xs h-8"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <Label className="text-xs">Chat ID</Label>
                  <Input
                    placeholder="Enter chat ID"
                    value={formData.chatId}
                    onChange={(e) => setFormData((prev) => ({ ...prev, chatId: e.target.value }))}
                    className="mt-1 bg-input border-border text-xs h-8"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="flex-1 min-h-0 flex flex-col">
            <CardHeader className="p-3 pb-2">
              <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Recent Destinations</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 flex-1 min-h-0">
              <ScrollArea className="h-full">
                <div className="space-y-1">
                  {recentDests.map((dest, idx) => (
                    <button
                      key={idx}
                      className="w-full text-left px-2 py-1.5 text-xs hover:bg-accent/50 transition-colors flex items-center justify-between"
                      onClick={() => {
                        if (dest.type === 'channel') {
                          setFormData((prev) => ({ ...prev, destinationType: 'channel', channelId: dest.name }))
                        } else {
                          setFormData((prev) => ({ ...prev, destinationType: 'chat', chatId: dest.name }))
                        }
                      }}
                    >
                      <span>{dest.name}</span>
                      <Badge variant="outline" className="text-[9px] px-1 py-0">{dest.type}</Badge>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="flex-1 flex flex-col gap-3 min-h-0">
          <Card className="flex-1 flex flex-col">
            <CardHeader className="p-3 pb-2">
              <CardTitle className="text-sm">Compose Message</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 flex-1 flex flex-col gap-3">
              <Textarea
                placeholder="Type your message here..."
                value={formData.message}
                onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
                className="flex-1 bg-input border-border resize-none min-h-[120px]"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {formData.message.length > 0 ? `${formData.message.length} characters` : 'Compose your message'}
                </span>
                <Button onClick={handleSend} disabled={loading || !formData.message.trim()} className="gap-2">
                  {loading ? (
                    <>
                      <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Sending
                    </>
                  ) : (
                    <>
                      <HiPaperAirplane className="h-4 w-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {statusMsg && (
            <Card className={cn(
              'flex-shrink-0',
              statusMsg.status === 'success' ? 'border-green-500/30' : 'border-destructive/30'
            )}>
              <CardContent className="p-3">
                <div className="flex items-start gap-2">
                  {statusMsg.status === 'success' ? (
                    <HiCheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  ) : (
                    <HiXCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      {statusMsg.status === 'success' ? 'Message Sent' : 'Send Failed'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {statusMsg.status === 'success'
                        ? `Delivered to ${statusMsg.destination ?? 'unknown'} (${statusMsg.destination_type ?? ''})`
                        : statusMsg.error_message ?? 'Unknown error'
                      }
                    </p>
                    {statusMsg.timestamp && (
                      <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                        <HiClock className="h-3 w-3" />
                        {statusMsg.timestamp}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {error && (
            <Card className="border-destructive/50 bg-destructive/10 flex-shrink-0">
              <CardContent className="p-3">
                <p className="text-sm text-destructive">{error}</p>
                <Button variant="outline" size="sm" onClick={handleSend} className="mt-2">Retry</Button>
              </CardContent>
            </Card>
          )}

          {displayHistory.length > 0 && (
            <Card className="flex-shrink-0">
              <CardHeader className="p-3 pb-2">
                <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Recent Messages</CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <ScrollArea className="max-h-40">
                  <div className="space-y-2">
                    {displayHistory.map((msg, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs border-b border-border/50 pb-2 last:border-0 last:pb-0">
                        {msg?.status === 'success' ? (
                          <HiCheckCircle className="h-3.5 w-3.5 text-green-500 shrink-0 mt-0.5" />
                        ) : (
                          <HiXCircle className="h-3.5 w-3.5 text-destructive shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <span className="truncate block">{msg?.message_sent ?? 'Message'}</span>
                          <span className="text-muted-foreground">{msg?.destination ?? ''} {msg?.timestamp ? `- ${msg.timestamp}` : ''}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
