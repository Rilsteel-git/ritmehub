import 'server-only'
import Anthropic from '@anthropic-ai/sdk'
import type { AiPlanRecord } from '@/types/database'
import { planSummary, sanitizeAiOutput } from '../ai-plan'
import type { TrainingPlan } from '../training-plan'

const MODEL = 'claude-sonnet-5-5'

const SYSTEM = `Kamu membantu pelari menyempurnakan rencana latihan yang sudah dihitung aturan sederhana. Kamu menerima ringkasan rencana tanpa tanggal. Jangan membuat rencana baru dan jangan mengubah pace.
Tugasmu:
- summary: 2-3 kalimat Bahasa Indonesia yang menjelaskan alasan arah rencana ini untuk pelari tersebut.
- weeks: hanya pekan yang perlu disesuaikan. factor antara 0.85 dan 1.1 (1 = tetap) dengan note singkat. Turunkan beban bila volume awal terlalu tinggi dibanding lari terakhir, tidur atau HRV buruk, atau persiapan singkat. Jangan menaikkan lebih dari 1.05 kecuali data jelas mendukung.
- advice: sampai 4 saran praktis singkat.
Bukan saran medis. Jika data kurang, katakan dengan jujur dan jangan mengarang angka.`

const SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    advice: { type: 'array', items: { type: 'string' } },
    weeks: {
      type: 'array',
      items: {
        type: 'object',
        properties: { week: { type: 'integer' }, factor: { type: 'number' }, note: { type: 'string' } },
        required: ['week', 'factor', 'note'],
        additionalProperties: false,
      },
    },
  },
  required: ['summary', 'advice', 'weeks'],
  additionalProperties: false,
} as const

export type AiPlanResult =
  { ok: true; record: AiPlanRecord } | { ok: false; reason: 'no-key' | 'key-rejected' | 'unavailable' | 'unusable' }

/** Asks the AI to refine the rule-based plan. Any failure returns a reason; the caller keeps the rule-based plan. */
export async function generateAiPlan(
  apiKey: string | null,
  plan: TrainingPlan,
  summaryInput: Parameters<typeof planSummary>[1],
): Promise<AiPlanResult> {
  if (!apiKey) return { ok: false, reason: 'no-key' }
  try {
    const client = new Anthropic({ apiKey, timeout: 50_000, maxRetries: 1 })
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4000,
      system: SYSTEM,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
      messages: [{ role: 'user', content: JSON.stringify(planSummary(plan, summaryInput)) }],
    })
    if (response.stop_reason !== 'end_turn') return { ok: false, reason: 'unusable' }
    const block = response.content.find(b => b.type === 'text')
    if (!block || block.type !== 'text') return { ok: false, reason: 'unusable' }
    const clean = sanitizeAiOutput(
      JSON.parse(block.text),
      plan.weeks.map(w => w.start),
    )
    if (!clean) return { ok: false, reason: 'unusable' }
    return { ok: true, record: { model: MODEL, generatedAt: new Date().toISOString(), ...clean } }
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError)
      return { ok: false, reason: 'key-rejected' }
    console.error('AI plan failed:', error instanceof Error ? error.name : 'Unknown error')
    return { ok: false, reason: error instanceof SyntaxError ? 'unusable' : 'unavailable' }
  }
}
