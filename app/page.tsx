'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { FiLayers, FiActivity, FiZap, FiLayout, FiGitMerge, FiSend, FiCopy, FiCheck, FiChevronDown, FiChevronRight, FiMenu, FiX, FiTerminal, FiAlertTriangle, FiArrowRight, FiCpu, FiCode, FiBox, FiChevronUp } from 'react-icons/fi'
import { TbBodyScan } from 'react-icons/tb'
import { RiGamepadLine } from 'react-icons/ri'

// ---- Constants ----

const MANAGER_AGENT_ID = '69973073e6d3f9483e207d55'

const AGENTS = [
  { id: '69973073e6d3f9483e207d55', name: 'Dev Swarm Coordinator', role: 'Manager', icon: 'manager', color: 'cyan' },
  { id: '69972ff025cb8c28e0542804', name: 'Architecture Agent', role: 'Architecture', icon: 'architecture', color: 'cyan' },
  { id: '6997303a4311691865b2dbd5', name: 'Pose Detection Agent', role: 'Pose Detection', icon: 'pose', color: 'magenta' },
  { id: '6997305a25cb8c28e0542808', name: 'Performance Agent', role: 'Performance', icon: 'performance', color: 'yellow' },
  { id: '6997303baf750e230a90283e', name: 'Gamification Agent', role: 'Gamification', icon: 'gamification', color: 'green' },
  { id: '6997303b08c71ee275255c7a', name: 'UI/UX Agent', role: 'UI/UX', icon: 'uiux', color: 'magenta' },
] as const

const EXAMPLE_PROMPTS = [
  'Scaffold the Expo Go + MediaPipe project with TypeScript',
  'Implement rep counting for squats using joint angles',
  'Optimize the pose detection pipeline for 30fps on Android',
  'Design a fitness challenge module with scoring and streaks',
  'Build the skeleton overlay component with joint highlights',
]

const QUICK_ACTIONS = [
  { label: 'Scaffold Project', prompt: 'Scaffold the Expo Go + MediaPipe project with TypeScript, including the full directory structure and initial configuration.' },
  { label: 'Add Pose Detection', prompt: 'Add MediaPipe pose detection integration to the Expo app with camera access and real-time landmark tracking.' },
  { label: 'Optimize Performance', prompt: 'Optimize the pose detection pipeline to achieve 30fps on mid-range Android devices.' },
  { label: 'Add Game Module', prompt: 'Design and implement a fitness challenge game module with scoring system, rep tracking, and streak rewards.' },
  { label: 'Design UI Component', prompt: 'Build a polished skeleton overlay component that renders pose landmarks with joint highlights and connection lines.' },
]

// ---- Sample Data ----

const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    id: 'sample-1',
    role: 'user',
    content: 'Scaffold the Expo Go + MediaPipe project with TypeScript',
    timestamp: '2024-01-15T10:30:00Z',
  },
  {
    id: 'sample-2',
    role: 'assistant',
    content: '',
    timestamp: '2024-01-15T10:30:05Z',
    parsedResponse: {
      summary: 'Project scaffolded with Expo Go + MediaPipe + TypeScript. All 5 domains contributed: Architecture defined the monorepo structure, Pose Detection set up the MediaPipe integration layer, Performance added initial optimization configs, Gamification stubbed the game engine, and UI/UX created the base component library.',
      domains_involved: ['Architecture', 'Pose Detection', 'Performance', 'Gamification', 'UI/UX'],
      implementation: [
        {
          domain: 'Architecture',
          code_blocks: [
            {
              file_path: 'src/app/_layout.tsx',
              language: 'typescript',
              code: 'import { Stack } from "expo-router";\nimport { GestureHandlerRootView } from "react-native-gesture-handler";\nimport { SafeAreaProvider } from "react-native-safe-area-context";\nimport { GameProvider } from "@/providers/GameProvider";\nimport { PoseProvider } from "@/providers/PoseProvider";\n\nexport default function RootLayout() {\n  return (\n    <GestureHandlerRootView style={{ flex: 1 }}>\n      <SafeAreaProvider>\n        <PoseProvider>\n          <GameProvider>\n            <Stack screenOptions={{ headerShown: false }} />\n          </GameProvider>\n        </PoseProvider>\n      </SafeAreaProvider>\n    </GestureHandlerRootView>\n  );\n}',
              description: 'Root layout with provider hierarchy: Gesture Handler > SafeArea > Pose > Game > Navigation',
            },
          ],
          notes: 'Monorepo structure with src/features for domain separation. Using expo-router for file-based navigation.',
        },
        {
          domain: 'Pose Detection',
          code_blocks: [
            {
              file_path: 'src/features/pose/usePoseDetection.ts',
              language: 'typescript',
              code: 'import { useCallback, useRef } from "react";\nimport { PoseLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";\n\nexport function usePoseDetection() {\n  const landmarkerRef = useRef<PoseLandmarker | null>(null);\n\n  const initialize = useCallback(async () => {\n    const vision = await FilesetResolver.forVisionTasks(\n      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"\n    );\n    landmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {\n      baseOptions: {\n        modelAssetPath: "pose_landmarker_lite.task",\n        delegate: "GPU",\n      },\n      runningMode: "VIDEO",\n      numPoses: 1,\n    });\n  }, []);\n\n  return { initialize, landmarkerRef };\n}',
              description: 'Core pose detection hook using MediaPipe PoseLandmarker with GPU delegation',
            },
          ],
          notes: 'Using lite model for mobile performance. GPU delegate for hardware acceleration.',
        },
      ],
      conflicts_resolved: [
        {
          conflict: 'Model size vs accuracy tradeoff',
          resolution: 'Selected lite model (3MB) over full model (12MB) for faster mobile startup',
          tradeoff: 'Slightly reduced accuracy on complex poses in exchange for 4x faster initialization',
        },
      ],
      next_steps: [
        'Install dependencies: npx expo install expo-camera react-native-gesture-handler',
        'Configure app.json with camera permissions for iOS and Android',
        'Implement the camera feed component with frame extraction',
        'Add pose landmark smoothing algorithm for jitter reduction',
      ],
    },
  },
]

// ---- Types ----

interface CodeBlock {
  file_path: string
  language: string
  code: string
  description: string
}

interface Implementation {
  domain: string
  code_blocks: CodeBlock[]
  notes: string
}

interface ConflictResolved {
  conflict: string
  resolution: string
  tradeoff: string
}

interface ParsedResponse {
  summary: string
  domains_involved: string[]
  implementation: Implementation[]
  conflicts_resolved: ConflictResolved[]
  next_steps: string[]
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  parsedResponse?: ParsedResponse
  error?: string
}

// ---- Inline ErrorBoundary ----

class InlineErrorBoundary extends React.Component<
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

// ---- Helpers ----

function getAgentIcon(iconKey: string, className?: string) {
  const cls = className || 'w-4 h-4'
  switch (iconKey) {
    case 'manager': return <FiGitMerge className={cls} />
    case 'architecture': return <FiLayers className={cls} />
    case 'pose': return <TbBodyScan className={cls} />
    case 'performance': return <FiZap className={cls} />
    case 'gamification': return <RiGamepadLine className={cls} />
    case 'uiux': return <FiLayout className={cls} />
    default: return <FiCode className={cls} />
  }
}

function getColorClasses(color: string) {
  switch (color) {
    case 'cyan': return { dot: 'bg-[hsl(180,100%,50%)]', glow: 'shadow-[0_0_8px_rgba(0,255,255,0.4)]', text: 'text-[hsl(180,100%,50%)]', bg: 'bg-[hsl(180,100%,50%)]' }
    case 'magenta': return { dot: 'bg-[hsl(300,80%,50%)]', glow: 'shadow-[0_0_8px_rgba(255,0,255,0.4)]', text: 'text-[hsl(300,80%,50%)]', bg: 'bg-[hsl(300,80%,50%)]' }
    case 'yellow': return { dot: 'bg-[hsl(60,100%,50%)]', glow: 'shadow-[0_0_8px_rgba(255,255,0,0.4)]', text: 'text-[hsl(60,100%,50%)]', bg: 'bg-[hsl(60,100%,50%)]' }
    case 'green': return { dot: 'bg-[hsl(120,100%,50%)]', glow: 'shadow-[0_0_8px_rgba(0,255,0,0.4)]', text: 'text-[hsl(120,100%,50%)]', bg: 'bg-[hsl(120,100%,50%)]' }
    default: return { dot: 'bg-muted-foreground', glow: '', text: 'text-muted-foreground', bg: 'bg-muted' }
  }
}

function parseAgentResponse(result: AIAgentResponse): ParsedResponse {
  const agentResult = result?.response?.result
  let parsed: any = agentResult

  if (typeof agentResult === 'string') {
    try {
      parsed = JSON.parse(agentResult)
    } catch {
      parsed = { summary: agentResult }
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    const messageText = result?.response?.message ?? ''
    parsed = { summary: messageText || 'No response received.' }
  }

  return {
    summary: parsed?.summary ?? parsed?.text ?? parsed?.message ?? '',
    domains_involved: Array.isArray(parsed?.domains_involved) ? parsed.domains_involved : [],
    implementation: Array.isArray(parsed?.implementation) ? parsed.implementation : [],
    conflicts_resolved: Array.isArray(parsed?.conflicts_resolved) ? parsed.conflicts_resolved : [],
    next_steps: Array.isArray(parsed?.next_steps) ? parsed.next_steps : [],
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-white">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-white">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-white">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-foreground/80">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-foreground/80">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-foreground/80">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold text-white">{part}</strong> : part
  )
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// ---- Sub-components ----

function AgentStatusDot({ status, color }: { status: 'idle' | 'active' | 'done' | 'error'; color: string }) {
  const colors = getColorClasses(color)
  if (status === 'active') {
    return <span className={`inline-block w-2.5 h-2.5 rounded-full ${colors.dot} ${colors.glow} animate-pulse`} />
  }
  if (status === 'done') {
    return <span className="inline-block w-2.5 h-2.5 rounded-full bg-[hsl(120,100%,50%)] shadow-[0_0_6px_rgba(0,255,0,0.4)]" />
  }
  if (status === 'error') {
    return <span className="inline-block w-2.5 h-2.5 rounded-full bg-destructive shadow-[0_0_6px_rgba(255,0,0,0.4)]" />
  }
  return <span className="inline-block w-2.5 h-2.5 rounded-full bg-muted-foreground/40" />
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true)
      }).catch(() => {
        setCopied(false)
      })
    }
  }, [text])

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [copied])

  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
      title="Copy code"
    >
      {copied ? <FiCheck className="w-3.5 h-3.5 text-[hsl(120,100%,50%)]" /> : <FiCopy className="w-3.5 h-3.5" />}
    </button>
  )
}

function CodeBlockCard({ block }: { block: CodeBlock }) {
  const [expanded, setExpanded] = useState(true)

  return (
    <div className="rounded border border-white/10 overflow-hidden my-3">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[hsl(260,25%,7%)]">
        <div className="flex items-center gap-2">
          <Badge className="bg-[hsl(300,80%,50%)]/20 text-[hsl(300,80%,50%)] border-[hsl(300,80%,50%)]/30 text-[10px] font-mono px-1.5 py-0">{block.file_path}</Badge>
          <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0 border-white/20 text-muted-foreground">{block.language}</Badge>
        </div>
        <div className="flex items-center gap-1">
          <CopyButton text={block.code} />
          <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
            {expanded ? <FiChevronUp className="w-3.5 h-3.5" /> : <FiChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
      {expanded && (
        <div className="bg-[hsl(260,30%,4%)] p-3 overflow-x-auto">
          <pre className="text-xs font-mono text-[hsl(180,80%,70%)] leading-relaxed whitespace-pre-wrap break-words"><code>{block.code}</code></pre>
        </div>
      )}
      {block.description && (
        <div className="px-3 py-1.5 bg-[hsl(260,25%,7%)] border-t border-white/5 text-xs text-muted-foreground">{block.description}</div>
      )}
    </div>
  )
}

function DomainSection({ impl }: { impl: Implementation }) {
  const [expanded, setExpanded] = useState(false)
  const agent = AGENTS.find(a => a.role.toLowerCase() === (impl.domain ?? '').toLowerCase()) ?? AGENTS.find(a => (impl.domain ?? '').toLowerCase().includes(a.role.toLowerCase()))
  const color = agent?.color ?? 'cyan'
  const icon = agent?.icon ?? 'architecture'

  return (
    <div className="border border-white/10 rounded-md overflow-hidden backdrop-blur-sm bg-card/30 mb-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className={getColorClasses(color).text}>{getAgentIcon(icon, 'w-4 h-4')}</span>
          <span className="font-semibold text-sm text-white">{impl.domain ?? 'Unknown Domain'}</span>
          <Badge variant="outline" className="text-[10px] border-white/20 text-muted-foreground">{Array.isArray(impl.code_blocks) ? impl.code_blocks.length : 0} files</Badge>
        </div>
        {expanded ? <FiChevronDown className="w-4 h-4 text-muted-foreground" /> : <FiChevronRight className="w-4 h-4 text-muted-foreground" />}
      </button>
      {expanded && (
        <div className="px-4 pb-4 border-t border-white/5">
          {Array.isArray(impl.code_blocks) && impl.code_blocks.map((block, idx) => (
            <CodeBlockCard key={idx} block={block} />
          ))}
          {impl.notes && (
            <div className="mt-3 p-3 rounded bg-muted/30 border border-white/5">
              <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
              <div className="text-sm text-foreground/80">{renderMarkdown(impl.notes)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function AgentResponseDisplay({ parsed }: { parsed: ParsedResponse }) {
  return (
    <div className="space-y-4">
      {/* Summary */}
      {parsed.summary && (
        <div className="p-4 rounded-md border border-[hsl(180,100%,50%)]/20 bg-[hsl(180,100%,50%)]/5 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <FiTerminal className="w-4 h-4 text-[hsl(180,100%,50%)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(180,100%,50%)]">Summary</span>
          </div>
          <div className="text-sm text-white/90 leading-relaxed">{renderMarkdown(parsed.summary)}</div>
        </div>
      )}

      {/* Domains Involved */}
      {parsed.domains_involved.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Domains:</span>
          {parsed.domains_involved.map((domain, i) => {
            const agent = AGENTS.find(a => domain.toLowerCase().includes(a.role.toLowerCase()))
            const color = agent?.color ?? 'cyan'
            return (
              <Badge key={i} variant="outline" className={`text-xs border-white/20 ${getColorClasses(color).text}`}>
                {domain}
              </Badge>
            )
          })}
        </div>
      )}

      {/* Implementation Sections */}
      {parsed.implementation.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FiCode className="w-4 h-4 text-[hsl(180,100%,50%)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(180,100%,50%)]">Implementation</span>
          </div>
          {parsed.implementation.map((impl, idx) => (
            <DomainSection key={idx} impl={impl} />
          ))}
        </div>
      )}

      {/* Conflicts Resolved */}
      {parsed.conflicts_resolved.length > 0 && (
        <div className="p-4 rounded-md border border-[hsl(60,100%,50%)]/20 bg-[hsl(60,100%,50%)]/5">
          <div className="flex items-center gap-2 mb-3">
            <FiAlertTriangle className="w-4 h-4 text-[hsl(60,100%,50%)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(60,100%,50%)]">Conflicts Resolved</span>
          </div>
          <div className="space-y-3">
            {parsed.conflicts_resolved.map((c, i) => (
              <div key={i} className="p-3 rounded bg-muted/20 border border-white/5">
                <p className="text-sm font-medium text-white mb-1">{c.conflict ?? ''}</p>
                <p className="text-xs text-foreground/70 mb-1"><span className="text-[hsl(120,100%,50%)] font-medium">Resolution:</span> {c.resolution ?? ''}</p>
                {c.tradeoff && <p className="text-xs text-foreground/60"><span className="text-[hsl(60,100%,50%)] font-medium">Tradeoff:</span> {c.tradeoff}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Steps */}
      {parsed.next_steps.length > 0 && (
        <div className="p-4 rounded-md border border-[hsl(300,80%,50%)]/20 bg-[hsl(300,80%,50%)]/5">
          <div className="flex items-center gap-2 mb-3">
            <FiArrowRight className="w-4 h-4 text-[hsl(300,80%,50%)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(300,80%,50%)]">Next Steps</span>
          </div>
          <ol className="space-y-2">
            {parsed.next_steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[hsl(300,80%,50%)]/20 text-[hsl(300,80%,50%)] text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                <span className="text-foreground/80">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

function LoadingSkeleton({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <div className="flex gap-3 max-w-3xl">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[hsl(180,100%,50%)]/20 border border-[hsl(180,100%,50%)]/30 flex items-center justify-center shadow-[0_0_10px_rgba(0,255,255,0.2)]">
        <FiGitMerge className="w-4 h-4 text-[hsl(180,100%,50%)]" />
      </div>
      <div className="flex-1 space-y-3">
        <div className="p-4 rounded-md border border-white/10 bg-card/30 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(180,100%,50%)]">Coordinating Agents</span>
            <span className="inline-block w-2 h-2 rounded-full bg-[hsl(180,100%,50%)] animate-pulse" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
            {AGENTS.slice(1).map((agent) => {
              const isActive = activeAgentId === agent.id || activeAgentId === MANAGER_AGENT_ID
              const colors = getColorClasses(agent.color)
              return (
                <div key={agent.id} className={`flex items-center gap-2 p-2 rounded border transition-all ${isActive ? 'border-white/20 bg-white/5' : 'border-white/5 bg-transparent'}`}>
                  <span className={isActive ? colors.text : 'text-muted-foreground/40'}>
                    {getAgentIcon(agent.icon, 'w-3.5 h-3.5')}
                  </span>
                  <span className={`text-xs font-medium ${isActive ? 'text-white' : 'text-muted-foreground/40'}`}>{agent.role}</span>
                  {isActive && <span className={`ml-auto w-1.5 h-1.5 rounded-full ${colors.dot} animate-pulse`} />}
                </div>
              )
            })}
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-muted/40 rounded animate-pulse w-full" />
            <div className="h-3 bg-muted/40 rounded animate-pulse w-4/5" />
            <div className="h-3 bg-muted/40 rounded animate-pulse w-3/5" />
          </div>
        </div>
      </div>
    </div>
  )
}

function WelcomeScreen({ onPromptClick }: { onPromptClick: (prompt: string) => void }) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center">
        {/* Title */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-lg bg-[hsl(180,100%,50%)]/10 border border-[hsl(180,100%,50%)]/30 flex items-center justify-center shadow-[0_0_20px_rgba(0,255,255,0.2)]">
              <TbBodyScan className="w-7 h-7 text-[hsl(180,100%,50%)]" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-wide mb-2 font-sans" style={{ textShadow: '0 0 30px rgba(0,255,255,0.3)' }}>PosePlay</h1>
          <p className="text-muted-foreground text-sm tracking-wider uppercase">AI Development Swarm for MediaPipe + Expo Go</p>
        </div>

        {/* Domain Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-8">
          {AGENTS.slice(1).map((agent) => {
            const colors = getColorClasses(agent.color)
            return (
              <div key={agent.id} className="p-3 rounded-md border border-white/10 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all hover:border-white/20 group">
                <span className={`${colors.text} block mb-2`}>{getAgentIcon(agent.icon, 'w-5 h-5 mx-auto')}</span>
                <p className="text-xs font-medium text-white group-hover:text-[hsl(180,100%,50%)] transition-colors">{agent.role}</p>
              </div>
            )
          })}
        </div>

        {/* Example Prompts */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Try an example</p>
          {EXAMPLE_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              onClick={() => onPromptClick(prompt)}
              className="w-full text-left p-3 rounded-md border border-white/10 bg-card/20 hover:bg-card/40 hover:border-[hsl(180,100%,50%)]/30 transition-all text-sm text-foreground/80 hover:text-white group flex items-center gap-3"
            >
              <FiArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-[hsl(180,100%,50%)] transition-colors flex-shrink-0" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-xl px-4 py-3 rounded-lg bg-[hsl(180,100%,50%)]/15 border border-[hsl(180,100%,50%)]/30 text-white text-sm shadow-[0_0_10px_rgba(0,255,255,0.1)]">
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3 mb-6 max-w-3xl">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[hsl(180,100%,50%)]/20 border border-[hsl(180,100%,50%)]/30 flex items-center justify-center shadow-[0_0_10px_rgba(0,255,255,0.2)]">
        <FiGitMerge className="w-4 h-4 text-[hsl(180,100%,50%)]" />
      </div>
      <div className="flex-1 min-w-0">
        {message.error ? (
          <div className="p-4 rounded-md border border-destructive/30 bg-destructive/10">
            <div className="flex items-center gap-2 mb-1">
              <FiAlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-xs font-semibold text-destructive uppercase tracking-wider">Error</span>
            </div>
            <p className="text-sm text-destructive/80">{message.error}</p>
          </div>
        ) : message.parsedResponse ? (
          <AgentResponseDisplay parsed={message.parsedResponse} />
        ) : message.content ? (
          <div className="p-4 rounded-md border border-white/10 bg-card/30 backdrop-blur-sm">
            {renderMarkdown(message.content)}
          </div>
        ) : null}
      </div>
    </div>
  )
}

// ---- Main Page ----

export default function Page() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleMode, setSampleMode] = useState(false)
  const [agentStatuses, setAgentStatuses] = useState<Record<string, 'idle' | 'active' | 'done' | 'error'>>({})

  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const displayMessages = sampleMode && messages.length === 0 ? SAMPLE_MESSAGES : messages

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [displayMessages, loading])

  // Auto-resize textarea
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }, [])

  const handleSend = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || loading) return

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    setActiveAgentId(MANAGER_AGENT_ID)

    // Set all agents to active
    const allActive: Record<string, 'idle' | 'active' | 'done' | 'error'> = {}
    AGENTS.forEach(a => { allActive[a.id] = 'active' })
    setAgentStatuses(allActive)

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    try {
      const result = await callAIAgent(trimmed, MANAGER_AGENT_ID)

      if (result.success) {
        const parsed = parseAgentResponse(result)

        const assistantMsg: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content: '',
          timestamp: new Date().toISOString(),
          parsedResponse: parsed,
        }

        setMessages(prev => [...prev, assistantMsg])

        // Mark involved domains as done
        const doneStatuses: Record<string, 'idle' | 'active' | 'done' | 'error'> = {}
        AGENTS.forEach(a => {
          const isDomainInvolved = parsed.domains_involved.some(d => d.toLowerCase().includes(a.role.toLowerCase()))
          doneStatuses[a.id] = isDomainInvolved ? 'done' : 'idle'
        })
        doneStatuses[MANAGER_AGENT_ID] = 'done'
        setAgentStatuses(doneStatuses)
      } else {
        const errorMsg: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content: '',
          timestamp: new Date().toISOString(),
          error: result.error ?? result?.response?.message ?? 'Unknown error occurred',
        }

        setMessages(prev => [...prev, errorMsg])

        const errorStatuses: Record<string, 'idle' | 'active' | 'done' | 'error'> = {}
        AGENTS.forEach(a => { errorStatuses[a.id] = 'error' })
        setAgentStatuses(errorStatuses)
      }
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        error: err instanceof Error ? err.message : 'Network error',
      }
      setMessages(prev => [...prev, errorMsg])

      const errorStatuses: Record<string, 'idle' | 'active' | 'done' | 'error'> = {}
      AGENTS.forEach(a => { errorStatuses[a.id] = 'error' })
      setAgentStatuses(errorStatuses)
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [input, loading])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }, [handleSend])

  const handlePromptClick = useCallback((prompt: string) => {
    setInput(prompt)
    if (textareaRef.current) {
      textareaRef.current.focus()
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px'
    }
  }, [])

  return (
    <InlineErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex font-sans">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-72' : 'w-0'} flex-shrink-0 transition-all duration-300 overflow-hidden border-r border-white/10 bg-[hsl(260,28%,7%)]`}>
          <div className="w-72 h-screen flex flex-col">
            {/* Sidebar Header */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[hsl(180,100%,50%)]/10 border border-[hsl(180,100%,50%)]/30 flex items-center justify-center shadow-[0_0_12px_rgba(0,255,255,0.2)]">
                  <TbBodyScan className="w-5 h-5 text-[hsl(180,100%,50%)]" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white tracking-wide">PosePlay</h2>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Dev Swarm</p>
                </div>
              </div>
            </div>

            {/* Agent Swarm Status */}
            <div className="p-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Agent Swarm</p>
              <div className="space-y-1.5">
                {AGENTS.map((agent) => {
                  const status = agentStatuses[agent.id] ?? 'idle'
                  const colors = getColorClasses(agent.color)
                  return (
                    <div key={agent.id} className={`flex items-center gap-2.5 p-2 rounded transition-colors ${status === 'active' ? 'bg-white/5' : 'hover:bg-white/5'}`}>
                      <AgentStatusDot status={status} color={agent.color} />
                      <span className={`${colors.text} flex-shrink-0`}>{getAgentIcon(agent.icon, 'w-3.5 h-3.5')}</span>
                      <span className="text-xs text-white/80 truncate">{agent.name}</span>
                      {agent.role === 'Manager' && (
                        <Badge variant="outline" className="ml-auto text-[9px] px-1 py-0 border-[hsl(180,100%,50%)]/30 text-[hsl(180,100%,50%)]">MGR</Badge>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <Separator className="bg-white/10" />

            {/* Quick Actions */}
            <div className="p-4 flex-1 overflow-y-auto">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Quick Actions</p>
              <div className="space-y-1.5">
                {QUICK_ACTIONS.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handlePromptClick(action.prompt)}
                    disabled={loading}
                    className="w-full text-left px-3 py-2 rounded text-xs text-foreground/70 hover:text-white hover:bg-white/5 transition-colors border border-transparent hover:border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>

            <Separator className="bg-white/10" />

            {/* Sample Data Toggle */}
            <div className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Sample Data</span>
                <Switch checked={sampleMode} onCheckedChange={setSampleMode} />
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <header className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[hsl(260,28%,7%)]/80 backdrop-blur-sm flex-shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
                {sidebarOpen ? <FiX className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
              </button>
              <div className="flex items-center gap-2">
                <FiCpu className="w-4 h-4 text-[hsl(180,100%,50%)]" />
                <span className="text-sm font-medium text-white">Dev Swarm Coordinator</span>
                {loading && (
                  <Badge className="bg-[hsl(300,80%,50%)]/20 text-[hsl(300,80%,50%)] border-[hsl(300,80%,50%)]/30 text-[10px] animate-pulse">Processing</Badge>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {displayMessages.length > 0 && (
                <Badge variant="outline" className="text-[10px] border-white/20 text-muted-foreground">{displayMessages.length} messages</Badge>
              )}
            </div>
          </header>

          {/* Chat Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto">
            {displayMessages.length === 0 && !loading ? (
              <WelcomeScreen onPromptClick={handlePromptClick} />
            ) : (
              <div className="p-4 md:p-6 max-w-4xl mx-auto">
                {displayMessages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} />
                ))}
                {loading && <LoadingSkeleton activeAgentId={activeAgentId} />}
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="border-t border-white/10 bg-[hsl(260,28%,7%)]/80 backdrop-blur-sm p-4 flex-shrink-0">
            <div className="max-w-3xl mx-auto">
              <div className="flex gap-3 items-end">
                <div className="flex-1 relative">
                  <Textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe what you want to build with MediaPipe + Expo Go..."
                    disabled={loading}
                    rows={1}
                    className="resize-none bg-input/50 border-white/10 text-white placeholder:text-muted-foreground/50 focus-visible:ring-[hsl(180,100%,50%)]/50 focus-visible:border-[hsl(180,100%,50%)]/30 pr-16 text-sm font-sans min-h-[44px] max-h-[160px]"
                  />
                  <span className="absolute right-3 bottom-2.5 text-[10px] text-muted-foreground/50">{input.length}</span>
                </div>
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className="bg-[hsl(180,100%,50%)] hover:bg-[hsl(180,100%,45%)] text-[hsl(260,30%,6%)] font-semibold shadow-[0_0_15px_rgba(0,255,255,0.3)] hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] transition-all h-[44px] px-4"
                >
                  {loading ? (
                    <FiBox className="w-4 h-4 animate-spin" />
                  ) : (
                    <FiSend className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground/40 mt-2 text-center">Press Enter to send. Shift+Enter for new line. The coordinator dispatches to 5 specialized agents.</p>
            </div>
          </div>
        </div>

        {/* Right Panel - Agent Activity */}
        {displayMessages.length > 0 && (
          <RightPanel messages={displayMessages} activeAgentId={activeAgentId} agentStatuses={agentStatuses} />
        )}
      </div>
    </InlineErrorBoundary>
  )
}

function RightPanel({ messages, activeAgentId, agentStatuses }: { messages: ChatMessage[]; activeAgentId: string | null; agentStatuses: Record<string, 'idle' | 'active' | 'done' | 'error'> }) {
  const [panelOpen, setPanelOpen] = useState(false)

  const lastAssistant = [...messages].reverse().find(m => m.role === 'assistant')
  const lastParsed = lastAssistant?.parsedResponse
  const involvedDomains = lastParsed?.domains_involved ?? []
  const totalCodeBlocks = Array.isArray(lastParsed?.implementation)
    ? lastParsed.implementation.reduce((acc, impl) => acc + (Array.isArray(impl?.code_blocks) ? impl.code_blocks.length : 0), 0)
    : 0

  return (
    <>
      {/* Toggle button */}
      {!panelOpen && (
        <button
          onClick={() => setPanelOpen(true)}
          className="fixed right-0 top-1/2 -translate-y-1/2 z-30 bg-[hsl(260,25%,9%)] border border-white/10 border-r-0 rounded-l-md p-2 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
        >
          <FiActivity className="w-4 h-4" />
        </button>
      )}

      {/* Panel */}
      <aside className={`${panelOpen ? 'w-64' : 'w-0'} flex-shrink-0 transition-all duration-300 overflow-hidden border-l border-white/10 bg-[hsl(260,28%,7%)]`}>
        <div className="w-64 h-screen flex flex-col">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiActivity className="w-4 h-4 text-[hsl(300,80%,50%)]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white">Activity</span>
            </div>
            <button onClick={() => setPanelOpen(false)} className="p-1 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
              <FiX className="w-3.5 h-3.5" />
            </button>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {/* Last Response Meta */}
              {lastParsed && (
                <div className="space-y-3">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Last Response</p>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded bg-muted/20 border border-white/5 text-center">
                      <p className="text-lg font-bold text-[hsl(180,100%,50%)]">{involvedDomains.length}</p>
                      <p className="text-[10px] text-muted-foreground">Domains</p>
                    </div>
                    <div className="p-2 rounded bg-muted/20 border border-white/5 text-center">
                      <p className="text-lg font-bold text-[hsl(300,80%,50%)]">{totalCodeBlocks}</p>
                      <p className="text-[10px] text-muted-foreground">Files</p>
                    </div>
                  </div>

                  {involvedDomains.length > 0 && (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">Domains Active</p>
                      <div className="flex flex-wrap gap-1.5">
                        {involvedDomains.map((d, i) => {
                          const agent = AGENTS.find(a => d.toLowerCase().includes(a.role.toLowerCase()))
                          const color = agent?.color ?? 'cyan'
                          return (
                            <Badge key={i} variant="outline" className={`text-[10px] border-white/20 ${getColorClasses(color).text}`}>
                              {d}
                            </Badge>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {(lastParsed?.conflicts_resolved?.length ?? 0) > 0 && (
                    <div className="p-2 rounded bg-[hsl(60,100%,50%)]/5 border border-[hsl(60,100%,50%)]/20">
                      <p className="text-[10px] text-[hsl(60,100%,50%)] font-medium">{lastParsed?.conflicts_resolved?.length ?? 0} conflict(s) resolved</p>
                    </div>
                  )}

                  {(lastParsed?.next_steps?.length ?? 0) > 0 && (
                    <div className="p-2 rounded bg-[hsl(300,80%,50%)]/5 border border-[hsl(300,80%,50%)]/20">
                      <p className="text-[10px] text-[hsl(300,80%,50%)] font-medium">{lastParsed?.next_steps?.length ?? 0} next step(s)</p>
                    </div>
                  )}
                </div>
              )}

              <Separator className="bg-white/10" />

              {/* Agent Status List */}
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">Agent Status</p>
                <div className="space-y-1">
                  {AGENTS.map((agent) => {
                    const status = agentStatuses[agent.id] ?? 'idle'
                    return (
                      <div key={agent.id} className="flex items-center gap-2 p-1.5">
                        <AgentStatusDot status={status} color={agent.color} />
                        <span className="text-[11px] text-white/70 truncate flex-1">{agent.role}</span>
                        <span className="text-[9px] text-muted-foreground capitalize">{status}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>
      </aside>
    </>
  )
}
