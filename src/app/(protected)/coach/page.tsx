'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import VoiceInput from '@/components/VoiceInput'
import {
  Send,
  Sparkles,
  ArrowUpRight,
  Plus,
  Trash2,
  Edit3,
  Search,
  MessageSquare,
  Database,
  Clock,
  Target,
  Brain,
  Lock,
  Activity,
  AlertTriangle,
  Copy,
  Check,
  RefreshCw,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  PanelLeft,
  PanelRight,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { coachUsageKey, useChatCoachMutation, useCoachAdvice, useStrategicCoachMutation, useStrategicCoachStatus } from '@/hooks/useAi'
import { aiService } from '@/services/ai-service'
import { useDashboardSummary, useDashboardToday } from '@/hooks/useDashboard'

const suggestedPrompts = [
  'Summarize my day',
  'How can I improve focus?',
  'Analyse my goals',
  'Analyse my skill growth',
  'Review my deep work',
  'What should I prioritize?',
]

const COACH_MODES = [
  { id: 'morning', label: 'Morning' },
  { id: 'review', label: 'Review' },
  { id: 'strategic', label: 'Strategic Mode' },
] as const

type CoachMode = (typeof COACH_MODES)[number]['id']

interface Message {
  role: 'user' | 'ai'
  content: string
  time?: string
  isError?: boolean
  failedPrompt?: string
}

interface ChatSession {
  id: string
  title: string
  createdAt: string
  updatedAt: string
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split('\n')

  const renderInlineBold = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g)
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-[#111735] dark:text-white">
            {part.slice(2, -2)}
          </strong>
        )
      }
      return <span key={idx}>{part}</span>
    })
  }

  return (
    <div className="space-y-2 text-sm sm:text-[15px] leading-relaxed break-words">
      {lines.map((line, i) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={i} className="h-1" />
        if (/^[-*•]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#6C3BFF] dark:bg-[#00DDF1] shrink-0" />
              <span className="flex-1">{renderInlineBold(trimmed.replace(/^[-*•]\s+/, ''))}</span>
            </div>
          )
        }
        const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/)
        if (numMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="font-bold text-[#6C3BFF] dark:text-[#00DDF1] shrink-0">
                {numMatch[1]}
              </span>
              <span className="flex-1">{renderInlineBold(numMatch[2])}</span>
            </div>
          )
        }
        return <p key={i}>{renderInlineBold(trimmed)}</p>
      })}
    </div>
  )
}

export default function Coach() {
  const queryClient = useQueryClient()
  const { authReady, user } = useAuth()
  const chatsKey = ['coachChats', user?.id]
  const messagesKey = (chatId: string | null) => ['coachMessages', user?.id, chatId]
  const cacheOptions = { staleTime: 60_000, refetchOnWindowFocus: false, retry: false }
  const chatsQuery = useQuery<ChatSession[]>({
    queryKey: chatsKey,
    queryFn: aiService.getUserChats,
    enabled: authReady && !!user,
    ...cacheOptions,
  })
  const chats = chatsQuery.data ?? []
  const setChats = (update: (chats: ChatSession[]) => ChatSession[]) =>
    queryClient.setQueryData<ChatSession[]>(chatsKey, (current) => update(current ?? []))
  const [selectedChatId, setActiveChatId] = useState<string | null>(null)
  const activeChatId = selectedChatId ?? chats[0]?.id ?? null
  const messagesQuery = useQuery<Message[]>({
    queryKey: messagesKey(activeChatId),
    queryFn: async () => (await aiService.getChatMessages(activeChatId!)).map((message) => ({
      role: message.role,
      content: message.content,
      time: new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
    enabled: authReady && !!user && !!activeChatId,
    ...cacheOptions,
  })
  const messages = messagesQuery.data ?? []
  const sending = useRef(false)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [editingChatId, setEditingChatId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

  // Panels & Drawers
  const [historyOpen, setHistoryOpen] = useState(true)
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false)
  const [contextOpen, setContextOpen] = useState(false)
  const [auditExpanded, setAuditExpanded] = useState(false)

  // Coach Modes
  const [selectedCoachType, setSelectedCoachType] = useState<CoachMode>('morning')

  // Scroll tracking
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [showScrollBottom, setShowScrollBottom] = useState(false)
  const isNearBottomRef = useRef(true)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const chatMutation = useChatCoachMutation()
  const isStrategicMode = selectedCoachType === 'strategic'
  const strategicStatusQuery = useStrategicCoachStatus(isStrategicMode)
  const strategicMutation = useStrategicCoachMutation()
  const dashboardSummaryQuery = useDashboardSummary(contextOpen, 60_000)
  const todayOverviewQuery = useDashboardToday(contextOpen, 60_000)

  const summary = dashboardSummaryQuery.data
  const todayOverview = todayOverviewQuery.data
  const strategicStatus = strategicStatusQuery.data
  const strategicAdvice = strategicMutation.data && !('locked' in strategicMutation.data)
    ? strategicMutation.data
    : undefined

  // One request per mode (shared across re-mounts) instead of a new AI call on every mount or tab switch
  const coachAdviceQuery = useCoachAdvice(selectedCoachType === 'review' ? 'review' : 'morning', !isStrategicMode)
  const coachLoading = coachAdviceQuery.isFetching && !coachAdviceQuery.data
  const coachData: any = isStrategicMode
    ? null
    : coachAdviceQuery.data ??
      (coachAdviceQuery.isError
        ? {
            error: true,
            summary:
              (coachAdviceQuery.error as any)?.response?.data?.message ||
              'AI Coach snapshot could not load. Try again shortly.',
            recommendations: [],
          }
        : null)

  const usageKey = coachUsageKey(user?.id)
  const usageQuery = useQuery({
    queryKey: usageKey,
    queryFn: aiService.getUsage,
    enabled: authReady && !!user && (isStrategicMode || !coachAdviceQuery.isPending),
    ...cacheOptions,
  })
  const usageCount = usageQuery.data?.count ?? 0
  const usageLimit = usageQuery.data?.limit ?? 20
  const loadUsage = () => queryClient.invalidateQueries({ queryKey: usageKey })

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scrollContainerRef.current
    if (!el) return
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    })
  }, [])

  useEffect(() => {
    if (messages.length === 0 && !isTyping) {
      isNearBottomRef.current = true
      scrollContainerRef.current?.scrollTo({ top: 0 })
      setShowScrollBottom(false)
    } else if (isNearBottomRef.current) {
      scrollToBottom(true)
    }
  }, [messages, isTyping, scrollToBottom])

  const handleChatScroll = () => {
    const el = scrollContainerRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    const nearBottom = distanceFromBottom < 90
    isNearBottomRef.current = nearBottom
    setShowScrollBottom(messages.length > 0 && !nearBottom)
  }

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  }, [input])

  const createNewChat = async () => {
    if (chatsQuery.isPending) return
    try {
      const newChat = await aiService.createUserChat(`Chat ${chats.length + 1}`)
      await queryClient.cancelQueries({ queryKey: chatsKey })
      setChats((previous) => [newChat, ...previous])
      queryClient.setQueryData(messagesKey(newChat.id), [])
      setActiveChatId(newChat.id)
      setMobileHistoryOpen(false)
    } catch (err) {
      console.error(err)
    }
  }

  const deleteChat = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await aiService.deleteUserChat(id)
      await queryClient.cancelQueries({ queryKey: chatsKey })
      const remaining = chats.filter((c) => c.id !== id)
      setChats((previous) => previous.filter((chat) => chat.id !== id))
      queryClient.removeQueries({ queryKey: messagesKey(id), exact: true })
      if (activeChatId === id) {
        setActiveChatId(remaining.length > 0 ? remaining[0].id : null)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const renameChat = async (id: string, e: React.FormEvent) => {
    e.preventDefault()
    if (!editTitle.trim()) return
    try {
      await aiService.renameUserChat(id, editTitle)
      await queryClient.cancelQueries({ queryKey: chatsKey })
      setChats((previous) => previous.map((c) => (c.id === id ? { ...c, title: editTitle } : c)))
      setEditingChatId(null)
    } catch (err) {
      console.error(err)
    }
  }

  const sendMessage = async (text: string, isRetry = false) => {
    const trimmed = text.trim()
    if (!trimmed || sending.current || chatsQuery.isPending || (activeChatId && messagesQuery.isPending)) return
    if (usageCount >= usageLimit) return

    sending.current = true
    let targetChatId = activeChatId
    if (!targetChatId) {
      try {
        const newChat = await aiService.createUserChat(trimmed.slice(0, 30) || 'New Conversation')
        await queryClient.cancelQueries({ queryKey: chatsKey })
        setChats((prev) => [newChat, ...prev])
        queryClient.setQueryData(messagesKey(newChat.id), [])
        setActiveChatId(newChat.id)
        targetChatId = newChat.id
      } catch (err) {
        console.error(err)
        sending.current = false
        return
      }
    }

    const targetMessagesKey = messagesKey(targetChatId)
    await queryClient.cancelQueries({ queryKey: targetMessagesKey })
    const setMessages = (update: (messages: Message[]) => Message[]) =>
      queryClient.setQueryData<Message[]>(targetMessagesKey, (current) => update(current ?? []))

    if (!isRetry) {
      const userMsg: Message = {
        role: 'user',
        content: trimmed,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, userMsg])
      setInput('')
    } else {
      setMessages((prev) => prev.filter((m) => !m.isError))
    }

    isNearBottomRef.current = true
    setIsTyping(true)

    try {
      const chatHistory = messages
        .filter((m) => !m.isError)
        .slice(-12)
        .map((m) => `${m.role === 'user' ? 'User' : 'Model'}: ${m.content}`)

      const result = await chatMutation.mutateAsync({
        message: trimmed,
        history: chatHistory,
        chatId: targetChatId || undefined,
      })

      setIsTyping(false)
      const responseContent = (result as any).summary || (result as any).response

      const aiResponse: Message = {
        role: 'ai',
        content:
          responseContent || "I'm having trouble connecting to the AI service. Please try again.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, aiResponse])
      if (!result.metadata?.fallbackUsed) void loadUsage()

      const currentChat = chats.find((c) => c.id === targetChatId)
      if (
        currentChat &&
        (currentChat.title.startsWith('Chat ') || currentChat.title === 'New AI Coach Session')
      ) {
        const cleanTitle = trimmed.slice(0, 28) + (trimmed.length > 28 ? '...' : '')
        void aiService.renameUserChat(targetChatId, cleanTitle).then(() => {
          setChats((prev) => prev.map((c) => (c.id === targetChatId ? { ...c, title: cleanTitle } : c)))
        }).catch(console.error)
      }
    } catch (err) {
      console.error(err)
      setIsTyping(false)
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          content: 'Unable to reach AI Coach right now. Please check your connection and retry.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
          failedPrompt: trimmed,
        },
      ])
    } finally {
      sending.current = false
    }
  }

  const handleCopy = async (content: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedIdx(idx)
      setTimeout(() => setCopiedIdx(null), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')
    if (lastUserMsg) {
      sendMessage(lastUserMsg.content, true)
    }
  }

  const filteredChats = chats.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const formatMinutes = (mins: number) => {
    if (!mins) return '0 min'
    return `${mins} min`
  }

  const historyListContent = (
    <div className="flex flex-col h-full min-h-0">
      <div className="p-3.5 space-y-3 border-b border-[#6C3BFF]/10 dark:border-white/10 shrink-0">
        <button
          type="button"
          onClick={createNewChat}
          className="w-full py-2.5 zn-app-btn-primary text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Plus size={15} /> New Chat
        </button>

        <div className="relative">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#47516D] dark:text-[#B9C4DE]"
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="w-full pl-8 pr-3 py-2 zn-app-input text-xs"
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-1">
        {filteredChats.length === 0 ? (
          <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] text-center py-8 px-3">
            No conversations yet. Start a new chat above.
          </p>
        ) : (
          filteredChats.map((chat) => {
            const active = activeChatId === chat.id
            return (
              <div
                key={chat.id}
                onClick={() => {
                  setActiveChatId(chat.id)
                  setMobileHistoryOpen(false)
                }}
                className={`p-2.5 rounded-xl text-xs flex items-center justify-between gap-2 cursor-pointer border group transition-colors ${
                  active
                    ? 'bg-[#6C3BFF]/12 dark:bg-[#6C3BFF]/24 border-[#6C3BFF]/30 dark:border-[#00DDF1]/35 text-[#111735] dark:text-white font-semibold'
                    : 'bg-transparent border-transparent text-[#47516D] dark:text-[#B9C4DE] hover:bg-[#6C3BFF]/6 dark:hover:bg-white/5 hover:text-[#111735] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <MessageSquare
                    size={13}
                    className={`shrink-0 ${
                      active ? 'text-[#6C3BFF] dark:text-[#00DDF1]' : ''
                    }`}
                  />
                  {editingChatId === chat.id ? (
                    <form
                      onSubmit={(e) => renameChat(chat.id, e)}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1"
                    >
                      <input
                        autoFocus
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={(e) => renameChat(chat.id, e as unknown as React.FormEvent)}
                        className="w-full px-1.5 py-0.5 rounded bg-white dark:bg-[#090D20] border border-[#6C3BFF] text-xs text-[#111735] dark:text-white focus:outline-none"
                      />
                    </form>
                  ) : (
                    <span className="truncate">{chat.title}</span>
                  )}
                </div>

                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    aria-label="Rename conversation"
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditingChatId(chat.id)
                      setEditTitle(chat.title)
                    }}
                    className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <Edit3 size={11} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete conversation"
                    onClick={(e) => deleteChat(chat.id, e)}
                    className="p-1 rounded hover:text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )

  const contextContent = (
    <div className="flex flex-col h-full min-h-0 overflow-y-auto p-4 space-y-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-[#6C3BFF]/12 dark:border-white/10 pb-2">
          <h3 className="zn-app-heading text-xs font-bold uppercase tracking-wider text-[#111735] dark:text-white flex items-center gap-1.5">
            <Database size={13} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
            Context Used
          </h3>
          <span className="text-[10px] font-bold text-[#0099AD] dark:text-[#00DDF1] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00DDF1]" /> Live
          </span>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-[#47516D] dark:text-[#B9C4DE] flex items-center gap-1.5">
              <Activity size={13} /> Activities
            </span>
            <span className="font-bold text-[#111735] dark:text-white">
              {summary?.todayActivitiesCount ?? 0} today
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#47516D] dark:text-[#B9C4DE] flex items-center gap-1.5">
              <Clock size={13} /> Deep Work Sessions
            </span>
            <span className="font-bold text-[#111735] dark:text-white">
              {summary?.todayDeepWorkSessionsCount ?? 0} today
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#47516D] dark:text-[#B9C4DE] flex items-center gap-1.5">
              <Target size={13} /> Goals
            </span>
            <span className="font-bold text-[#111735] dark:text-white">
              {summary?.currentGoalsCount ?? 0} active
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#47516D] dark:text-[#B9C4DE] flex items-center gap-1.5">
              <Brain size={13} /> Deep Work Today
            </span>
            <span className="font-bold text-[#111735] dark:text-white">
              {formatMinutes(todayOverview?.deepWorkSummary?.totalMinutes ?? 0)}
            </span>
          </div>
          <div className="flex justify-between items-center border-t border-[#6C3BFF]/10 dark:border-white/10 pt-2.5">
            <span className="text-[#47516D] dark:text-[#B9C4DE]">Morning Check-in</span>
            <span
              className={`font-bold text-[11px] uppercase ${
                todayOverview?.morningCheckIn
                  ? 'text-[#0099AD] dark:text-[#00DDF1]'
                  : 'text-amber-500'
              }`}
            >
              {todayOverview?.morningCheckIn ? 'Completed' : 'Pending'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#47516D] dark:text-[#B9C4DE]">CEO Score</span>
            <span className="font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
              {summary?.currentCeoScore ?? 0} / 100
            </span>
          </div>
        </div>
      </div>

      {!isStrategicMode && coachData && !coachData.error && (
        <div className="p-3.5 rounded-2xl bg-[#F7F8FF] dark:bg-[#090D20]/70 border border-[#6C3BFF]/15 dark:border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1]">
              Mode Insight
            </span>
          </div>
          <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            {coachData.summary}
          </p>
        </div>
      )}
    </div>
  )

  return (
    <div className="flex gap-4 h-[calc(100dvh-5.75rem)] md:h-[calc(100dvh-6.75rem)] min-h-0 min-w-0 relative">
      {/* Desktop Left Panel: Collapsible Conversation History */}
      {historyOpen && (
        <aside className="hidden lg:flex flex-col w-64 shrink-0 zn-app-card overflow-hidden min-h-0">
          {historyListContent}
        </aside>
      )}

      {/* Mobile / Tablet History Drawer */}
      <AnimatePresence>
        {mobileHistoryOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileHistoryOpen(false)}
              className="fixed inset-0 bg-[#090D20]/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#10162C] border-r border-[#6C3BFF]/15 dark:border-white/10 flex flex-col"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#6C3BFF]/10 dark:border-white/10">
                <span className="zn-app-heading text-sm font-bold text-[#111735] dark:text-white">
                  Conversations
                </span>
                <button
                  type="button"
                  onClick={() => setMobileHistoryOpen(false)}
                  aria-label="Close conversations"
                  className="p-1.5 rounded-lg text-[#47516D] dark:text-[#B9C4DE]"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 min-h-0">{historyListContent}</div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Center Pane: Conversation-First Interface */}
      <section className="flex-1 min-w-0 min-h-0 zn-app-card flex flex-col overflow-hidden relative">
        {/* Compact Header */}
        <header className="px-4 sm:px-6 py-3 border-b border-[#6C3BFF]/12 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-white/60 dark:bg-[#10162C]/60 backdrop-blur-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  setMobileHistoryOpen(true)
                } else {
                  setHistoryOpen((v) => !v)
                }
              }}
              aria-label="Toggle conversation history"
              title="Toggle conversation history"
              className="p-2 rounded-xl border border-[#6C3BFF]/15 dark:border-white/12 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
            >
              <PanelLeft size={16} />
            </button>

            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shrink-0">
              <Sparkles size={16} />
            </div>

            <div className="min-w-0">
              <h1 className="zn-app-heading text-sm sm:text-base font-bold text-[#111735] dark:text-white truncate">
                AI Coach
              </h1>
              <p className="text-[10px] font-semibold text-[#0099AD] dark:text-[#00DDF1] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00DDF1]" />
                Connected to CEO OS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap min-w-0">
            {/* Compact Mode Segmented Control */}
            <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-[#EDF1FF] dark:bg-[#090D20]/80 border border-[#6C3BFF]/15 dark:border-white/10">
              {COACH_MODES.map((m) => {
                const active = selectedCoachType === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedCoachType(m.id)
                      scrollContainerRef.current?.scrollTo({ top: 0 })
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-all ${
                      active
                        ? 'bg-white dark:bg-[#151B38] text-[#6C3BFF] dark:text-[#00DDF1] shadow-sm'
                        : 'text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white'
                    }`}
                  >
                    {m.label}
                    {m.id === 'strategic' && strategicStatus?.eligible === false && <Lock size={10} aria-hidden="true" />}
                  </button>
                )
              })}
            </div>

            {/* Daily AI Usage Pill */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F7F8FF] dark:bg-[#090D20]/70 border border-[#6C3BFF]/15 dark:border-white/10 text-[11px] font-semibold text-[#47516D] dark:text-[#B9C4DE]">
              <span>
                {usageCount}/{usageLimit}
              </span>
              <div className="w-12 h-1.5 rounded-full bg-[#EDF1FF] dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#6C3BFF] to-[#00DDF1]"
                  style={{ width: `${Math.min(100, (usageCount / Math.max(1, usageLimit)) * 100)}%` }}
                />
              </div>
            </div>

            {/* Context Panel Toggle */}
            <button
              type="button"
              onClick={() => setContextOpen((v) => !v)}
              aria-label="Toggle context panel"
              title="Toggle context & insights"
              className={`p-2 rounded-xl border transition-colors ${
                contextOpen
                  ? 'border-[#6C3BFF] dark:border-[#00DDF1] bg-[#6C3BFF]/10 text-[#6C3BFF] dark:text-[#00DDF1]'
                  : 'border-[#6C3BFF]/15 dark:border-white/12 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1]'
              }`}
            >
              <PanelRight size={16} />
            </button>
          </div>
        </header>

        {/* Scrollable Chat Messages Area */}
        <div
          ref={scrollContainerRef}
          onScroll={handleChatScroll}
          className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 relative"
        >
          {isStrategicMode && (
            <section aria-labelledby="strategic-mode-heading" className="max-w-3xl mx-auto rounded-2xl border border-[#6C3BFF]/20 dark:border-[#00DDF1]/25 bg-[#F7F8FF]/90 dark:bg-[#090D20]/65 p-4 space-y-3 text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE]">
              <h2 id="strategic-mode-heading" className="flex items-center gap-2 font-semibold text-[#111735] dark:text-white">
                <Sparkles size={15} className="text-[#6C3BFF] dark:text-[#00DDF1]" /> Strategic Mode
              </h2>
              {strategicStatusQuery.isPending ? (
                <p role="status">Checking your unlock progress…</p>
              ) : !strategicStatus ? (
                <p role="alert">
                  Could not load unlock progress.{' '}
                  <button type="button" onClick={() => void strategicStatusQuery.refetch()} className="font-semibold underline">
                    Try again
                  </button>
                </p>
              ) : !strategicStatus.eligible ? (
                <>
                  <p className="font-semibold text-[#111735] dark:text-white">
                    {strategicStatus.loggedDays} of {strategicStatus.requiredDays} days logged
                  </p>
                  <progress
                    aria-label="Strategic Mode unlock progress"
                    value={strategicStatus.loggedDays}
                    max={strategicStatus.requiredDays}
                    className="h-2 w-full accent-[#6C3BFF] dark:accent-[#00DDF1]"
                  />
                  <p>
                    {strategicStatus.remainingDays === 1
                      ? 'Log 1 more day to unlock pattern analysis.'
                      : `Log ${strategicStatus.remainingDays} more days to unlock pattern analysis.`}{' '}
                    Save a{' '}
                    <Link href="/dashboard" className="font-semibold underline">Morning Check-in</Link>
                    {' '}to count today.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Unlocked with {strategicStatus.loggedDays} logged days. Analyze patterns in your performance,
                    focus, goals, and capability.
                  </p>
                  <button
                    type="button"
                    disabled={strategicMutation.isPending || usageCount >= usageLimit}
                    onClick={() => strategicMutation.mutate(undefined, { onSuccess: () => { void loadUsage() } })}
                    className="px-3 py-2 zn-app-btn-primary font-semibold disabled:opacity-45"
                  >
                    {strategicMutation.isPending ? 'Analyzing…' : 'Run Strategic Analysis'}
                  </button>
                  {usageCount >= usageLimit && <p>You’ve reached today’s AI limit. Try again tomorrow.</p>}
                  {strategicMutation.isError && <p role="alert">Could not run strategic analysis. Try again.</p>}
                  {strategicAdvice && (
                    <div role={strategicAdvice.error ? 'alert' : 'status'} className="pt-3 space-y-2 border-t border-[#6C3BFF]/10 dark:border-white/10">
                      <p className="text-[#111735] dark:text-[#F8FAFF] leading-relaxed">{strategicAdvice.summary}</p>
                      {[
                        { title: 'Recommendations', items: strategicAdvice.recommendations },
                        { title: 'Priority Actions', items: strategicAdvice.priorityActions },
                      ].map(({ title, items }) => items.length > 0 && (
                        <div key={title}>
                          <h3 className="font-semibold">{title}</h3>
                          <ul className="list-disc pl-4">
                            {items.map((item, index) => <li key={index}>{item}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {/* Collapsible Coach Mode Snapshot Banner */}
          {!isStrategicMode && (coachData || coachLoading) && (
            <div className="max-w-3xl mx-auto rounded-2xl border border-[#6C3BFF]/20 dark:border-[#00DDF1]/25 bg-[#F7F8FF]/90 dark:bg-[#090D20]/65 overflow-hidden">
              <button
                type="button"
                aria-expanded={auditExpanded}
                onClick={() => setAuditExpanded((v) => !v)}
                className="w-full px-4 py-2.5 flex items-center justify-between text-left text-xs font-semibold text-[#111735] dark:text-white"
              >
                <span className="flex items-center gap-2">
                  <Sparkles size={13} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                  <span>
                    {selectedCoachType === 'morning' ? 'Morning' : 'Review'} Coach Snapshot
                  </span>
                </span>
                {auditExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {auditExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-[#6C3BFF]/10 dark:border-white/10 space-y-3 text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE]">
                  {coachLoading ? (
                    <p className="italic">Loading coach snapshot...</p>
                  ) : (
                    <>
                      <p className="text-[#111735] dark:text-[#F8FAFF] leading-relaxed">
                        {coachData.summary}
                      </p>
                      {Array.isArray(coachData.recommendations) &&
                        coachData.recommendations.length > 0 && (
                          <ul className="space-y-1 text-xs">
                            {coachData.recommendations.map((r: string, idx: number) => (
                              <li key={idx}>• {r}</li>
                            ))}
                          </ul>
                        )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Empty State vs Conversation Messages */}
          {messages.length === 0 && !isTyping ? (
            <div className="max-w-2xl mx-auto py-8 sm:py-12 text-center space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center mx-auto shadow-lg">
                <Sparkles size={26} />
              </div>
              <div className="space-y-2">
                <h2 className="zn-app-heading text-xl sm:text-2xl font-bold text-[#111735] dark:text-white">
                  Start a conversation with your AI Coach
                </h2>
                <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] max-w-md mx-auto">
                  Get personalized guidance grounded in your real activities, deep work sessions, goals, and skills.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {suggestedPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    disabled={usageCount >= usageLimit}
                    className="p-3.5 rounded-2xl border border-[#6C3BFF]/15 dark:border-white/10 bg-white/80 dark:bg-[#090D20]/60 hover:border-[#6C3BFF]/45 dark:hover:border-[#00DDF1]/45 text-xs sm:text-sm font-semibold text-[#111735] dark:text-white flex items-center justify-between gap-2 transition-all disabled:opacity-50"
                  >
                    <span>{p}</span>
                    <ArrowUpRight size={14} className="text-[#6C3BFF] dark:text-[#00DDF1] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-5">
              {messages.map((msg, i) => {
                const isLastAi = msg.role === 'ai' && i === messages.length - 1
                return (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`flex items-start gap-3 max-w-[92%] sm:max-w-[84%] ${
                        msg.role === 'user' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[11px] font-bold ${
                          msg.role === 'user'
                            ? 'bg-gradient-to-br from-[#6C3BFF] to-[#5265F5] text-white'
                            : 'bg-[#00DDF1]/15 text-[#0099AD] dark:text-[#00DDF1] border border-[#00DDF1]/30'
                        }`}
                      >
                        {msg.role === 'user' ? 'You' : 'AI'}
                      </div>

                      <div className="space-y-1.5 min-w-0">
                        <div
                          className={`px-4 py-3.5 rounded-2xl ${
                            msg.role === 'user'
                              ? 'bg-gradient-to-r from-[#6C3BFF] to-[#5265F5] text-white rounded-tr-sm shadow-sm'
                              : msg.isError
                                ? 'bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 rounded-tl-sm'
                                : 'bg-[#F7F8FF] dark:bg-[#090D20]/75 border border-[#6C3BFF]/15 dark:border-white/10 text-[#111735] dark:text-[#F8FAFF] rounded-tl-sm'
                          }`}
                        >
                          {msg.isError ? (
                            <div className="space-y-2.5 text-sm">
                              <div className="flex items-center gap-2 font-semibold">
                                <AlertTriangle size={16} />
                                <span>{msg.content}</span>
                              </div>
                              {msg.failedPrompt && (
                                <button
                                  type="button"
                                  onClick={() => sendMessage(msg.failedPrompt!, true)}
                                  className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                >
                                  <RefreshCw size={12} /> Retry
                                </button>
                              )}
                            </div>
                          ) : msg.role === 'user' ? (
                            <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                              {msg.content}
                            </p>
                          ) : (
                            <FormattedMessage content={msg.content} />
                          )}
                        </div>

                        <div
                          className={`flex items-center gap-3 px-1 text-[11px] text-[#47516D] dark:text-[#B9C4DE] ${
                            msg.role === 'user' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          {msg.time && <span>{msg.time}</span>}
                          {msg.role === 'ai' && !msg.isError && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopy(msg.content, i)}
                                aria-label="Copy response"
                                className="inline-flex items-center gap-1 hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
                              >
                                {copiedIdx === i ? (
                                  <>
                                    <Check size={12} /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} /> Copy
                                  </>
                                )}
                              </button>
                              {isLastAi && !chatMutation.isPending && (
                                <button
                                  type="button"
                                  onClick={handleRegenerate}
                                  aria-label="Regenerate response"
                                  className="inline-flex items-center gap-1 hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
                                >
                                  <RefreshCw size={12} /> Regenerate
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[11px] font-bold bg-[#00DDF1]/15 text-[#0099AD] dark:text-[#00DDF1] border border-[#00DDF1]/30">
                      AI
                    </div>
                    <div className="px-4 py-3.5 rounded-2xl rounded-tl-sm bg-[#F7F8FF] dark:bg-[#090D20]/75 border border-[#6C3BFF]/15 dark:border-white/10 flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full bg-[#6C3BFF] dark:bg-[#00DDF1] animate-bounce"
                        style={{ animationDelay: '0ms' }}
                      />
                      <span
                        className="w-2 h-2 rounded-full bg-[#5265F5] animate-bounce"
                        style={{ animationDelay: '150ms' }}
                      />
                      <span
                        className="w-2 h-2 rounded-full bg-[#00DDF1] animate-bounce"
                        style={{ animationDelay: '300ms' }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scroll to Latest Floating Button */}
        {showScrollBottom && (
          <button
            type="button"
            onClick={() => {
              isNearBottomRef.current = true
              scrollToBottom(true)
            }}
            className="self-end shrink-0 mx-4 mb-2 px-3.5 py-2 rounded-full bg-white dark:bg-[#151B38] border border-[#6C3BFF]/30 dark:border-[#00DDF1]/40 text-xs font-semibold text-[#6C3BFF] dark:text-[#00DDF1] shadow-lg inline-flex items-center gap-1.5"
          >
            <ArrowDown size={13} /> Scroll to Latest
          </button>
        )}

        {/* Compact Quick Prompts Bar (during active conversation) */}
        {messages.length > 0 && (
          <div className="px-4 sm:px-6 py-2 border-t border-[#6C3BFF]/10 dark:border-white/10 flex flex-wrap items-center gap-2 shrink-0 bg-white/40 dark:bg-[#10162C]/40">
            {suggestedPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendMessage(p)}
                disabled={usageCount >= usageLimit || chatMutation.isPending}
                className="text-[11px] font-semibold px-3 py-1 rounded-full border border-[#6C3BFF]/20 dark:border-white/12 bg-white/80 dark:bg-[#090D20]/70 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] hover:border-[#6C3BFF]/45 max-w-full whitespace-normal break-words text-left transition-colors disabled:opacity-45"
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Bottom Composer */}
        <div className="p-3 sm:p-4 border-t border-[#6C3BFF]/12 dark:border-white/10 bg-white/75 dark:bg-[#10162C]/80 backdrop-blur-md shrink-0">
          {usageCount >= usageLimit ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs">
              <span className="font-semibold text-amber-700 dark:text-amber-300">
                Daily AI limit reached ({usageCount}/{usageLimit} used today).
              </span>
              <Link
                href="/subscription"
                className="px-3.5 py-1.5 rounded-lg zn-app-btn-primary text-white font-semibold"
              >
                View Plans
              </Link>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-2">
              <VoiceInput context="coach" onTranscript={(text) => setInput((previous) => [previous, text].filter(Boolean).join(' '))} />
              <div className="flex items-end gap-2.5">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage(input)
                  }
                }}
                placeholder="Ask your AI Coach anything..."
                aria-label="Message AI Coach"
                className="min-w-0 flex-1 px-4 py-3 zn-app-input text-sm resize-none max-h-[140px]"
              />
              <button
                type="button"
                onClick={() => sendMessage(input)}
                disabled={chatMutation.isPending || chatsQuery.isPending || !!(activeChatId && messagesQuery.isPending) || !input.trim()}
                aria-label="Send message"
                className="h-12 px-4 sm:px-5 zn-app-btn-primary font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-45"
              >
                <Send size={16} />
              </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Right Panel: Collapsible Context & Insights (Desktop xl+ or Drawer) */}
      {contextOpen && (
        <>
          <aside className="hidden xl:flex flex-col w-72 shrink-0 zn-app-card overflow-hidden min-h-0">
            {contextContent}
          </aside>

          <div className="fixed inset-0 z-50 xl:hidden flex justify-end">
            <div
              onClick={() => setContextOpen(false)}
              className="fixed inset-0 bg-[#090D20]/60 backdrop-blur-sm"
            />
            <aside className="relative z-10 w-80 max-w-[88vw] h-full bg-white dark:bg-[#10162C] border-l border-[#6C3BFF]/15 dark:border-white/10 flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#6C3BFF]/10 dark:border-white/10">
                <span className="zn-app-heading text-sm font-bold text-[#111735] dark:text-white">
                  Coach Context
                </span>
                <button
                  type="button"
                  onClick={() => setContextOpen(false)}
                  aria-label="Close context panel"
                  className="p-1.5 rounded-lg text-[#47516D] dark:text-[#B9C4DE]"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 min-h-0">{contextContent}</div>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}
