import type { Metadata } from 'next'
import SubmitButton from '@/features/workspace/components/SubmitButton'
import { buttonClass, Note, Notice, PageIntro } from '@/features/workspace/components/ui'
import { COACH_PROMPTS, conversation, MAX_MESSAGE } from '@/features/workspace/demo'
import { routes } from '@/features/workspace/nav'
import { askCoach, clearCoach } from '@/features/workspace/server/actions'
import { readDemoState } from '@/features/workspace/server/demo-store'
import { readTargets } from '@/features/workspace/server/goals-store'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Coach pribadi' }

const bubble = 'max-w-[88%] whitespace-pre-line rounded-[18px] border p-5 text-[15px] leading-[1.8] shadow-card'
const who = 'mb-3 block font-mono text-[10px] font-semibold tracking-[1px]'

export default async function CoachPage() {
  await requireWorkspace(routes.coach)
  const [stored, { profile }] = await Promise.all([readDemoState(), readTargets()])
  const state = { ...stored, profile }
  const messages = conversation(state)

  return (
    <>
      <PageIntro
        eyebrow="AI COACH"
        title="Satu percakapan. Konteks yang utuh."
        description="Pemulihan, tidur, persiapan event, dan kebiasaan makan."
      />
      <div className="max-w-[900px]">
        <Notice>
          Coach AI belum aktif: jawaban masih berupa panduan tetap dan belum membaca datamu. Tidak ada analisis tubuh
          atau rekomendasi medis.
        </Notice>

        <div aria-live="polite" className="flex flex-col gap-4">
          <div className={`${bubble} border-ws-border bg-ws-surface`}>
            <small className={`${who} text-ws-green`}>RITME COACH</small>
            Halo. Mau mengevaluasi sesi latihan terakhir, melihat tidurmu, atau menyiapkan{' '}
            {state.profile.goal || 'target pribadi'}?
          </div>
          {messages.map((message, i) =>
            message.role === 'user' ? (
              <div key={i} className={`${bubble} self-end border-ws-primary bg-ws-primary text-white`}>
                <small className={`${who} text-ws-accent`}>KAMU</small>
                {message.text}
              </div>
            ) : (
              <div key={i} className={`${bubble} border-ws-border bg-ws-surface`}>
                <small className={`${who} text-ws-green`}>RITME COACH</small>
                {message.text}
              </div>
            ),
          )}
        </div>

        <form action={askCoach} className="my-5 flex flex-wrap gap-2">
          {COACH_PROMPTS.map(prompt => (
            <SubmitButton
              key={prompt}
              name="question"
              value={prompt}
              className="rounded-full border border-ws-border bg-ws-surface px-4 py-2 text-[13px] hover:border-ws-green disabled:opacity-55"
            >
              {prompt}
            </SubmitButton>
          ))}
        </form>

        <form action={askCoach} className="flex gap-2.5 rounded-2xl border border-ws-border bg-ws-surface p-2">
          <label htmlFor="question" className="sr-only">
            Pesan untuk coach
          </label>
          <input
            id="question"
            name="question"
            placeholder="Tanyakan sesuatu ke coach…"
            maxLength={MAX_MESSAGE}
            required
            autoComplete="off"
            autoFocus={messages.length > 0}
            className="min-w-0 flex-1 bg-transparent px-3 text-[15px] outline-none"
          />
          <SubmitButton pendingLabel="Mengirim…" className={buttonClass('primary', 'min-w-[110px]')}>
            Kirim
          </SubmitButton>
        </form>
        <Note>Riwayat percakapan tersimpan hanya di browser ini. Model AI belum aktif.</Note>
        {messages.length > 0 && (
          <form action={clearCoach}>
            <SubmitButton className="text-[13px] font-semibold text-ws-green underline underline-offset-4">
              Hapus riwayat percakapan
            </SubmitButton>
          </form>
        )}
      </div>
    </>
  )
}
