/** Shown at once while a workspace page loads, so a click on the menu always responds. Pulse stops with reduced motion. */
export default function Loading() {
  const block = 'rounded-[20px] bg-ws-surface-subtle motion-safe:animate-pulse'
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Memuat halaman…</span>
      <div className={`${block} h-3 w-32 !rounded-md`} />
      <div className={`${block} mt-4 h-11 w-full max-w-[520px] !rounded-xl`} />
      <div className={`${block} mt-3 h-4 w-full max-w-[380px] !rounded-md`} />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`${block} h-[132px] border border-ws-border bg-ws-surface`} />
        ))}
      </div>
      <div className={`${block} mt-6 h-[320px] border border-ws-border bg-ws-surface`} />
    </div>
  )
}
