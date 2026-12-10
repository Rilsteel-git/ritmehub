type Props = { size?: 'md' | 'sm'; inverted?: boolean }

export default function Wordmark({ size = 'md', inverted = false }: Props) {
  const md = size === 'md'
  return (
    <span
      className={`inline-flex items-center gap-2.5 font-heading font-extrabold tracking-[-1.5px] ${md ? 'text-[31px]' : 'text-[25px]'} leading-none`}
    >
      <span
        aria-hidden="true"
        className={`grid place-items-center rounded-lg bg-orange text-ink ${md ? 'h-[35px] w-[33px] text-[26px]' : 'h-[29px] w-[27px] text-[21px]'} leading-none`}
      >
        r.
      </span>
      <span className={inverted ? 'text-white' : 'text-ink'}>
        ritme<span className="text-orange">.</span>
      </span>
    </span>
  )
}
