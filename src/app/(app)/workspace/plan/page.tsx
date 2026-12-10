import type { Metadata } from 'next'
import Link from 'next/link'
import { formatDistance } from '@/features/activities/format'
import { ownerSession } from '@/features/auth/owner-session'
import DismissibleNotice from '@/features/workspace/components/DismissibleNotice'
import PlanTabs from '@/features/workspace/components/PlanTabs'
import Toast from '@/features/workspace/components/Toast'
import {
  buttonClass,
  Card,
  CardHead,
  EmptyState,
  Eyebrow,
  MetricCard,
  Notice,
  PageIntro,
  Pill,
  table,
  twoCols,
} from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { daysUntil, isRecent, localDay, todayIso, weekDates } from '@/features/workspace/plan'
import { hasAiKey } from '@/features/ai/key-store'
import { applyAiPlan } from '@/features/workspace/ai-plan'
import { regenerateAiPlan, saveCheckinAction } from '@/features/workspace/server/actions'
import { listCheckins, type CheckinDay } from '@/features/workspace/server/checkins'
import { loadPlanData, type ActivityRow } from '@/features/workspace/server/plan-data'
import { readTargets } from '@/features/workspace/server/goals-store'
import { adjustSession, readinessScore, type Band, type Symptom } from '@/features/workspace/readiness'
import { requireWorkspace } from '@/features/workspace/server/guard'
import { finishToSeconds } from '@/features/workspace/targets'
import {
  baselineFrom,
  buildPlan,
  formatPace,
  formatPaceRange,
  GOAL_KM,
  returnFromIllness,
  type PaceRange,
  type Phase,
  type SessionKind,
} from '@/features/workspace/training-plan'
import { isSupabaseConfigured } from '@/lib/env/public'

export const metadata: Metadata = { title: 'Rencana latihan' }
// The AI step can take up to a minute when a target is saved or the plan is rebuilt.
export const maxDuration = 60

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]
const KIND_LABEL: Record<SessionKind, string> = {
  easy: 'Easy run',
  long: 'Long run',
  quality: 'Tempo',
  race: 'Hari event',
}
const KIND_HINT: Record<SessionKind, string> = {
  easy: 'Lari santai, napas masih bisa mengobrol. Tujuannya membangun volume tanpa menumpuk lelah.',
  long: 'Sesi terpanjang pekan ini. Jalankan pelan dan stabil, jangan mengejar pace.',
  quality: 'Sesi kualitas: pemanasan ringan, bagian utama di pace tempo, lalu pendinginan.',
  race: 'Hari event. Mulai terkendali dan jaga tenaga untuk paruh akhir.',
}
const PHASE_LABEL: Record<Phase, string> = {
  base: 'Fondasi',
  build: 'Membangun',
  peak: 'Puncak',
  taper: 'Taper',
  race: 'Pekan event',
}

const daysAgo = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10)
const SYMPTOMS: { value: Symptom; label: string }[] = [
  { value: 'sehat', label: 'Sehat' },
  { value: 'lemas', label: 'Lemas' },
  { value: 'demam', label: 'Demam' },
  { value: 'sakit', label: 'Sakit' },
]
const dayNumber = (iso: string) => Number(iso.slice(8))
const monthOf = (iso: string) => MONTHS[Number(iso.slice(5, 7)) - 1]
const dateLabel = (iso: string) => `${dayNumber(iso)} ${monthOf(iso)} ${iso.slice(0, 4)}`
const km = (n: number) => `${n.toFixed(1).replace(/\.0$/, '')} km`
const stamp = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})
const pace = (range: PaceRange | null) => (range ? `${formatPaceRange(range)} /km` : null)

const BAND_TEXT: Record<Band, { label: string; tone: 'success' | 'warning' }> = {
  siap: { label: 'Siap latihan sesuai rencana', tone: 'success' },
  cukup: { label: 'Cukup siap, pertimbangkan sedikit lebih ringan', tone: 'warning' },
  rendah: { label: 'Kesiapan rendah, pilih sesi lebih ringan', tone: 'warning' },
  'sangat-rendah': { label: 'Kesiapan sangat rendah, pertimbangkan istirahat', tone: 'warning' },
}

export default async function PlanPage({ searchParams }: PageProps<'/workspace/plan'>) {
  await requireWorkspace(routes.plan)
  const { day, saved, ai } = await searchParams
  const { profile, active } = await readTargets()

  const today = todayIso()
  const dates = weekDates(today)
  const todayIndex = dates.indexOf(today)
  const parsed = Number(day)
  const selected = Number.isInteger(parsed) && parsed >= 1 && parsed <= 7 ? parsed - 1 : todayIndex

  // Garmin data (connection, last sync, wellness days, five weeks of activities) and whether an AI key is saved.
  let connected = false
  let lastSync: string | null = null
  let daily: Awaited<ReturnType<typeof loadPlanData>>['daily'] = []
  let activities: ActivityRow[] = []
  let aiKey = false
  let checkins: CheckinDay[] = []
  if (isSupabaseConfigured()) {
    const session = await ownerSession()
    if (session.ok) {
      ;({ connected, lastSync, daily, activities } = await loadPlanData(session, today))
      aiKey = await hasAiKey(session.supabase)
      checkins = await listCheckins(session.supabase, session.user.id, daysAgo(today, 7))
    }
  }

  const available = Number(profile.available) || 0
  const baseline = baselineFrom(activities, today)
  const rulePlan =
    profile.goal && available
      ? buildPlan({
          goal: profile.goal,
          eventDate: profile.event || null,
          targetFinishS: finishToSeconds(profile.finish),
          availableDays: available,
          today,
          baseline,
        })
      : null
  const aiRecord = active?.ai_plan ?? null
  // Fever or sickness in the last week restarts this week lower (nothing is made up later).
  const symptomToday = checkins.find(c => c.day === today)?.status ?? null
  const lastSick = checkins.find(c => c.status === 'demam' || c.status === 'sakit')
  const sinceSick = lastSick ? -(daysUntil(lastSick.day, today) ?? 99) : null
  const plan = rulePlan ? returnFromIllness(applyAiPlan(rulePlan, aiRecord), sinceSick, today) : null
  const week = plan?.weeks[0] ?? null
  const sessionAt = (i: number) => week?.sessions.find(s => s.day === i) ?? null

  const byDay = new Map<string, typeof activities>()
  for (const item of activities) {
    const key = localDay(item.started_at)
    if (key && dates.includes(key)) byDay.set(key, [...(byDay.get(key) ?? []), item])
  }
  const doneKm = [...byDay.values()].flat().reduce((sum, a) => sum + (Number(a.distance_m) || 0), 0) / 1000
  const picked = sessionAt(selected)
  const left = profile.event ? daysUntil(profile.event, today) : null
  const ready = readinessScore(daily, activities, today)
  const ranToday = (byDay.get(today) ?? []).length > 0
  const todaySession = sessionAt(todayIndex)
  const advice = todaySession ? adjustSession(todaySession, ready, ranToday, symptomToday) : null
  const range =
    monthOf(dates[0]) === monthOf(dates[6])
      ? `${dayNumber(dates[0])}–${dayNumber(dates[6])} ${monthOf(dates[6])} ${dates[6].slice(0, 4)}`
      : `${dayNumber(dates[0])} ${monthOf(dates[0])} – ${dayNumber(dates[6])} ${monthOf(dates[6])} ${dates[6].slice(0, 4)}`

  return (
    <>
      <Toast show={saved === '1'} param="saved">
        Target berhasil tersimpan
      </Toast>
      {ai === 'ok' && (
        <Toast show param="ai">
          AI selesai menyusun rencanamu
        </Toast>
      )}
      {ai && ai !== 'ok' && ai !== 'no-key' && ai !== 'no-plan' && (
        <Toast show param="ai" tone="error">
          {ai === 'key-rejected'
            ? 'Key AI ditolak. Periksa key di Pengaturan. Rencana memakai aturan sederhana.'
            : 'AI belum bisa menyusun rencana sekarang. Rencana memakai aturan sederhana; coba "Susun ulang dengan AI" nanti.'}
        </Toast>
      )}
      <PlanTabs active="plan" />
      <PageIntro
        eyebrow="RENCANA MINGGUAN"
        title="Konsisten, dengan ruang untuk pulih."
        description={`Pekan ${range}.`}
      />

      {!connected ? (
        <DismissibleNotice id="garmin-not-connected" tone="info">
          Garmin belum terhubung, jadi rencana memakai targetmu saja.{' '}
          <Link href={routes.settings} className="font-semibold underline underline-offset-4">
            Hubungkan Garmin
          </Link>{' '}
          agar volume dan pace awal mengikuti larimu.
        </DismissibleNotice>
      ) : lastSync && isRecent(lastSync, 36) ? (
        <DismissibleNotice id={`garmin-fresh-${lastSync}`} tone="success">
          Selamat, data Garmin sudah terbarui. Sinkron terakhir {stamp.format(new Date(lastSync))}.
        </DismissibleNotice>
      ) : (
        <DismissibleNotice id={`garmin-stale-${lastSync ?? 'never'}`}>
          Data Garmin belum terbarui
          {lastSync ? ` sejak ${stamp.format(new Date(lastSync))}` : ' (belum pernah tersinkron)'}. Rencana tetap
          memakai targetmu dan data yang sudah ada. Tekan <strong>Sinkronkan</strong>; kalau gagal, key Garmin mungkin
          kedaluwarsa, tempel yang baru di{' '}
          <Link href={routes.settings} className="font-semibold underline underline-offset-4">
            Pengaturan
          </Link>
          .
        </DismissibleNotice>
      )}

      {!profile.goal || !available ? (
        <Card className="mb-6">
          <EmptyState title="Belum ada rencana.">
            Pilih target event dan jumlah hari latihan per minggu. Setelah disimpan, rencana per pekan lengkap dengan
            jarak dan pace akan muncul di sini.
          </EmptyState>
          <Link href={routes.targets} className={buttonClass('primary')}>
            Atur target event
          </Link>
        </Card>
      ) : !plan ? (
        <Notice tone="error">
          Rencana belum bisa dibuat: tanggal event sudah lewat atau target tidak dikenal.{' '}
          <Link href={routes.targets} className="font-semibold underline underline-offset-4">
            Perbarui target
          </Link>
          .
        </Notice>
      ) : (
        <>
          {plan.warnings.map(text => (
            <DismissibleNotice key={text} id={`warning-${text}`}>
              {text}
            </DismissibleNotice>
          ))}
          <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <MetricCard
              label="Target pekan ini"
              value={km(week?.km ?? 0)}
              icon="route"
              note={`Fase ${PHASE_LABEL[week?.phase ?? 'base'].toLowerCase()} · sudah ${km(doneKm)}`}
            />
            <MetricCard
              label="Pace easy"
              value={plan.paces.easy ? formatPaceRange(plan.paces.easy) : '—'}
              unit={plan.paces.easy ? '/km' : undefined}
              icon="activity"
              note={plan.paces.easy ? 'Untuk easy run' : 'Isi target finish untuk pace'}
            />
            <MetricCard
              label="Pace target event"
              value={plan.paces.race ? formatPace(plan.paces.race) : '—'}
              unit={plan.paces.race ? '/km' : undefined}
              icon="spark"
              note={profile.finish ? `Finish ${profile.finish}` : 'Belum ada target finish'}
            />
            <MetricCard
              label="Pace long run"
              value={plan.paces.long ? formatPaceRange(plan.paces.long) : '—'}
              unit={plan.paces.long ? '/km' : undefined}
              icon="route"
              note="Pelan dan stabil"
            />
          </div>
        </>
      )}

      <nav aria-label="Hari dalam pekan" className="my-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-7">
        {dates.map((date, i) => {
          const planned = sessionAt(i)
          const sessions = byDay.get(date) ?? []
          const meters = sessions.reduce((sum, s) => sum + (Number(s.distance_m) || 0), 0)
          return (
            <Link
              key={date}
              href={`${routes.plan}?day=${i + 1}`}
              scroll={false}
              aria-current={i === selected ? 'date' : undefined}
              className="min-h-[150px] rounded-2xl border border-ws-border bg-ws-surface px-3 py-4 shadow-card hover:border-[#91ac9e] aria-[current=date]:border-2 aria-[current=date]:border-ws-green aria-[current=date]:bg-ws-success-background aria-[current=date]:px-[11px] aria-[current=date]:py-[15px]"
            >
              <small className="font-mono text-[11px] font-medium uppercase">
                {DAYS[i]}
                {i === todayIndex && ' · hari ini'}
              </small>
              <strong className="mt-2 mb-3 block font-heading text-[26px] font-extrabold">{dayNumber(date)}</strong>
              <span className="block text-[12px] leading-normal">
                {planned ? `${KIND_LABEL[planned.kind]} · ${km(planned.km)}` : plan ? 'Istirahat' : 'Belum diatur'}
              </span>
              {sessions.length > 0 && (
                <span className="mt-1.5 block text-[12px] font-semibold text-ws-green">
                  Selesai · {formatDistance(meters)}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className={twoCols}>
        <Card>
          <Pill>{`${DAY_NAMES[selected]}, ${dayNumber(dates[selected])} ${monthOf(dates[selected])}`}</Pill>
          <h2 className="mt-5 font-heading text-[24px] font-extrabold tracking-[-0.03em]">
            {picked ? `${KIND_LABEL[picked.kind]} · ${km(picked.km)}` : plan ? 'Istirahat' : 'Belum ada rencana'}
          </h2>
          {picked && (
            <p className="mt-2 text-[14px]">
              {pace(picked.pace) ? (
                <>
                  Pace <strong>{pace(picked.pace)}</strong>
                </>
              ) : (
                'Pace belum bisa dihitung. Isi target finish atau sinkronkan aktivitas lari.'
              )}
            </p>
          )}
          <p className="mt-3 text-[14px] text-ws-text-muted">
            {picked
              ? KIND_HINT[picked.kind]
              : plan
                ? 'Hari tanpa sesi terjadwal, untuk pemulihan.'
                : 'Atur target event dan hari latihan untuk mengisi rencana.'}
          </p>
          {selected === todayIndex && (
            <div className="mt-5 rounded-xl border border-ws-border bg-ws-surface-subtle px-4 py-3 text-[13px]">
              <strong className="block">Kondisi hari ini</strong>
              <form action={saveCheckinAction} className="mt-2">
                <span className="mb-1 block text-ws-text-muted">Bagaimana badanmu hari ini?</span>
                <span className="flex flex-wrap gap-2">
                  {SYMPTOMS.map(item => (
                    <button
                      key={item.value}
                      name="status"
                      value={item.value}
                      aria-pressed={symptomToday === item.value}
                      className="rounded-full border border-ws-border bg-ws-surface px-3 py-1 text-[13px] font-semibold hover:border-ws-green aria-pressed:border-ws-green aria-pressed:bg-ws-success-background"
                    >
                      {item.label}
                    </button>
                  ))}
                </span>
              </form>
              {ready.score === null ? (
                <span className="text-ws-text-muted">
                  {ready.reason === 'no-recent-data'
                    ? 'Belum ada data tidur atau HRV terbaru, jadi saran memakai rencana saja. Sinkronkan Garmin untuk menyesuaikan dengan kondisimu.'
                    : 'Datanya belum cukup untuk menilai kesiapan. Sinkronkan Garmin beberapa hari.'}
                </span>
              ) : (
                <>
                  <span className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-heading text-[28px] leading-none font-extrabold">{ready.score}</span>
                    <span className="text-ws-text-muted">/ 100</span>
                    <Pill tone={BAND_TEXT[ready.band].tone}>{BAND_TEXT[ready.band].label}</Pill>
                  </span>
                  <ul className="mt-3 grid gap-1 text-ws-text-muted">
                    {ready.components.map(c => (
                      <li key={c.key}>
                        <strong className="text-ws-text">{c.label}</strong> {Math.round(c.score)} · {c.detail}
                      </li>
                    ))}
                  </ul>
                  <small className="mt-2 block text-[12px] text-ws-text-muted">
                    Perkiraan Ritme dari tidur, HRV, denyut istirahat, stres, Body Battery, dan beban latihanmu
                    dibanding rata-rata harimu sendiri. Ini bukan skor Training Readiness Garmin dan bukan penilaian
                    medis.
                    {ready.limited && ' Datanya masih sedikit, jadi angka ini kasar dan bisa berubah.'}
                  </small>
                </>
              )}
              {advice?.changed && todaySession && (
                <p className="mt-3 rounded-lg bg-ws-warning-background px-3 py-2">
                  <strong>
                    Disarankan hari ini:{' '}
                    {advice.kind === 'rest'
                      ? 'istirahat atau jalan santai'
                      : `${KIND_LABEL[advice.kind]} · ${km(advice.km)}`}
                  </strong>{' '}
                  (rencana {KIND_LABEL[todaySession.kind]} · {km(todaySession.km)}). {advice.note}
                </p>
              )}
              {!advice?.changed && advice?.note && <p className="mt-3">{advice.note}</p>}
            </div>
          )}
        </Card>
        <Card>
          <Eyebrow>EVENT BERIKUTNYA</Eyebrow>
          <h2 className="font-heading text-[24px] font-extrabold tracking-[-0.03em]">
            {profile.eventName || profile.goal || 'Belum ada event'}
          </h2>
          <p className="mt-1 text-[14px] text-ws-text-muted">
            {profile.eventName && profile.goal ? `${profile.goal} · ` : ''}
            {profile.event ? dateLabel(profile.event) : 'Tanggal belum ditentukan'}
            {profile.goal && GOAL_KM[profile.goal] ? ` · ${km(GOAL_KM[profile.goal])}` : ''}
            {profile.finish && ` · target ${profile.finish}`}
          </p>
          <p className="mt-3 font-heading text-[28px] leading-none font-extrabold">
            {left === null
              ? 'Belum ada hitung mundur'
              : left > 0
                ? `${left} hari lagi`
                : left === 0
                  ? 'Hari ini!'
                  : 'Event sudah lewat'}
          </p>
          {left !== null && left > 7 && (
            <p className="mt-1 text-[13px] text-ws-text-muted">Sekitar {Math.floor(left / 7)} minggu lagi.</p>
          )}
          <Link
            href={active ? `${routes.targets}?edit=${active.id}` : routes.targets}
            className={buttonClass('secondary', 'mt-5')}
          >
            {active ? 'Ubah target' : 'Atur target event'}
          </Link>
        </Card>
      </div>

      {plan && (
        <Card className="mt-6">
          <CardHead
            title="Saran AI"
            kicker={aiRecord ? `Disusun ${stamp.format(new Date(aiRecord.generatedAt))}` : 'Belum disusun'}
            aside={aiRecord ? <Pill>AI aktif</Pill> : <Pill tone="neutral">Aturan sederhana</Pill>}
          />
          {aiRecord ? (
            <>
              <p className="text-[14px] leading-relaxed">{aiRecord.summary}</p>
              {aiRecord.advice.length > 0 && (
                <ul className="mt-3 list-disc pl-5 text-[14px] text-ws-text-muted">
                  {aiRecord.advice.map(tip => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="text-[14px] text-ws-text-muted">
              {aiKey ? (
                'Tekan tombol di bawah agar AI menyempurnakan rencana ini.'
              ) : (
                <>
                  Rencana ini memakai aturan sederhana. Tempel API key AI di{' '}
                  <Link href={routes.settings} className="font-semibold underline underline-offset-4">
                    Pengaturan
                  </Link>{' '}
                  agar AI ikut menyusunnya saat kamu menyimpan target.
                </>
              )}
            </p>
          )}
          {aiKey && (
            <form action={regenerateAiPlan} className="mt-4">
              <button type="submit" className={buttonClass('secondary')}>
                Susun ulang dengan AI
              </button>
            </form>
          )}
          <p className="mt-3 text-[12px] text-ws-text-muted">
            AI hanya menyesuaikan jarak tiap pekan dalam batas aman (turun hingga 15%, naik hingga 10%) dan tidak
            mengubah pace maupun hari event. Bukan saran medis.
          </p>
        </Card>
      )}

      {plan && (
        <Card className="mt-6">
          <CardHead
            title="Rencana per pekan"
            kicker={`${plan.weeks.length} dari ${plan.totalWeeks} pekan sampai event. Jarak dan pace dihitung dari targetmu dan larimu 4 pekan terakhir.`}
          />
          <div className={`${table.wrap} !mt-0`}>
            <table className={table.table}>
              <thead>
                <tr>
                  {['Pekan', 'Fase', 'Total', 'Long run', 'Sesi'].map(head => (
                    <th key={head} scope="col" className={table.th}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {plan.weeks.map((w, i) => {
                  const long = w.sessions.find(s => s.kind === 'long' || s.kind === 'race')
                  return (
                    <tr key={w.start}>
                      <td className={table.td}>
                        {dayNumber(w.start)} {monthOf(w.start).slice(0, 3)}
                        {i === 0 && ' (ini)'}
                      </td>
                      <td className={table.td}>{PHASE_LABEL[w.phase]}</td>
                      <td className={table.td}>{km(w.km)}</td>
                      <td className={table.td}>{long ? km(long.km) : '—'}</td>
                      <td className={table.td}>
                        {w.sessions.map(s => `${DAYS[s.day]} ${km(s.km)}`).join(' · ')}
                        {w.note && <small className="mt-1 block text-[12px] text-ws-text-muted">{w.note}</small>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-ws-text-muted">
            Ini rencana berbasis aturan sederhana (naik bertahap, pekan pemulihan tiap 4 pekan, taper menjelang event),
            bukan program dari pelatih dan bukan saran medis. Hentikan atau kurangi beban bila ada nyeri atau kelelahan
            yang tidak biasa.
          </p>
        </Card>
      )}
    </>
  )
}
