/**
 * The mark of Koinonía with one of its three people away from their place. They come back when the parent `group`
 * has its `data-way-home` link pointed at or focused.
 */
export function LostFriend({ className }: { className?: string }) {
  const comesBack =
    "group-has-[[data-way-home]:is(:hover,:focus-visible)]:opacity-100"
  const leaves =
    "group-has-[[data-way-home]:is(:hover,:focus-visible)]:opacity-0"
  const fades = "transition-opacity duration-500 motion-reduce:transition-none"
  return (
    <svg
      aria-hidden
      viewBox="4.7 5.7 28 18.3"
      fill="none"
      strokeLinecap="round"
      className={`stroke-highlight ${className ?? ""}`}
    >
      <g strokeWidth="1.6">
        <path d="M10 20a8 5 0 0 0 6 1.693M10 17.5a8 7 0 0 1 4-5" />
        <path
          d="M16 21.693a8 5 0 0 0 6-1.693M22 17.5a8 7 0 0 0-4-5"
          className={`opacity-0 ${comesBack} ${fades}`}
        />
      </g>
      <g strokeWidth="0.35" className={`${leaves} ${fades}`}>
        <path
          d="M17.4 21.62a8 5 0 0 0 4.6-1.62M22 17.5a8 7 0 0 0-4-5"
          strokeDasharray="0.01 1"
          strokeWidth="0.5"
        />
        <circle cx="23.5" cy="19" r="3.4" className="fill-brand stroke-none" />
        <circle cx="23.5" cy="19" r="2.6" strokeDasharray="0.9 0.915" />
      </g>
      <g className="fill-highlight stroke-none">
        <circle cx="16" cy="10.5" r="2.8" />
        <circle cx="8.5" cy="19" r="2.8" />
        <circle
          cx="23.5"
          cy="19"
          r="2.8"
          className="translate-x-[5.5px] translate-y-[-9.5px] animate-wander transition-[translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-has-[[data-way-home]:is(:hover,:focus-visible)]:translate-x-0 group-has-[[data-way-home]:is(:hover,:focus-visible)]:translate-y-0 motion-reduce:animate-none motion-reduce:transition-none"
        />
      </g>
    </svg>
  )
}
