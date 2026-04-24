import type { ReactElement, SVGProps } from 'react'

export type HomeSvgIcon = (props: SVGProps<SVGSVGElement>) => ReactElement

export const WarningCircleIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <circle cx="7" cy="7" r="5.7" stroke="currentColor" strokeWidth="1.3" />
    <path d="M7 4.2v3.2M7 9.2h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
  </svg>
)

export const ShieldDotIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path
      d="M7 1.4 11.5 2.8v3.7c0 2.5-1.8 4.5-4.5 5.8-2.7-1.3-4.5-3.3-4.5-5.8V2.8L7 1.4Z"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.3"
    />
    <path d="m5 6.9 1.5 1.5L9.4 5.4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" />
  </svg>
)

export const BugIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <rect x="4" y="3.5" width="6" height="7.5" rx="3" stroke="currentColor" strokeWidth="1.2" />
    <path
      d="M5 3.5 4 2.2M9 3.5l1-1.3M2.5 6H4M10 6h1.5M2.5 8.5H4M10 8.5h1.5M5.5 11l-1 1.3M8.5 11l1 1.3"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.2"
    />
  </svg>
)

export const StepsIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path
      d="M1.8 11.7h2.1V9.5H6v-2.2h2.1V5.1h2.1V2.9h2.1"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.2"
    />
  </svg>
)

export const GlobeWestIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
    <path
      d="M1.7 7h10.6M7 1.5c1.7 1.6 2.6 3.6 2.6 5.5S8.7 12.4 7 12.5c-1.7-.1-2.6-3.6-2.6-5.5S5.3 3.1 7 1.5Z"
      stroke="currentColor"
      strokeWidth="1.2"
    />
  </svg>
)

export const BrowsersIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <rect x="2.5" y="2" width="9.5" height="7.5" rx="1" stroke="currentColor" strokeWidth="1.2" />
    <path d="M2.5 4.3h9.5" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="4" cy="3.2" r="0.3" fill="currentColor" />
    <circle cx="5" cy="3.2" r="0.3" fill="currentColor" />
    <rect x="4.5" y="5.5" width="5.5" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.2" fill="#fff" />
  </svg>
)

export const CloudCheckIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path
      d="M4 10.2h6.1a2.4 2.4 0 0 0 .2-4.8 3.3 3.3 0 0 0-6.4-.7 2.5 2.5 0 0 0 .1 5Z"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.2"
    />
    <path d="m5.5 7.8 1 1 2-2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" />
  </svg>
)

export const HeadCircuitIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path
      d="M9.5 12.5v-2a1 1 0 0 1 1-1 1.5 1.5 0 0 0 0-3 4 4 0 1 0-6.8 3.5v2.5"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.2"
    />
    <circle cx="7.5" cy="6" r="0.7" fill="currentColor" />
    <path d="M7.5 6 5.5 6" stroke="currentColor" strokeWidth="1.1" />
  </svg>
)

export const RoutingIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <path d="M6 4h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="7" cy="7" r="1.6" stroke="currentColor" strokeWidth="1.3" />
    <circle cx="13" cy="13" r="1.6" stroke="currentColor" strokeWidth="1.3" />
    <path d="M8.6 7H12a1.5 1.5 0 0 1 1.5 1.5V11" stroke="currentColor" strokeLinecap="round" strokeWidth="1.3" />
  </svg>
)

export const InternetIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 30 30" {...props}>
    <circle cx="15" cy="15" r="11" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M4 15h22M15 4c3.5 3.3 5.5 7.3 5.5 11S18.5 22.7 15 26c-3.5-3.3-5.5-7.3-5.5-11S11.5 7.3 15 4Z"
      stroke="currentColor"
      strokeWidth="1.6"
    />
  </svg>
)

export const GlobeLinkIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 30 30" {...props}>
    <circle cx="15" cy="15" r="11" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M4 15h22M15 4c3.2 3.3 5 7.3 5 11s-1.8 7.7-5 11c-3.2-3.3-5-7.3-5-11s1.8-7.7 5-11Z"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <circle cx="23" cy="23" r="4" fill="#fff" stroke="currentColor" strokeWidth="1.6" />
    <path d="M21.3 23h3.4M23 21.3v3.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const GearIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 30 30" {...props}>
    <path
      d="m15 4.5.8 2.4 2.5-.5 1.3 2.2 2.3 1 .1 2.5 1.9 1.7-1.2 2.3.5 2.5-2.2 1.3-1 2.3-2.5.1-1.7 1.9-2.3-1.2-2.5.5-1.3-2.2-2.3-1-.1-2.5-1.9-1.7 1.2-2.3L4 11l2.2-1.3 1-2.3 2.5-.1L11.4 5.3 13.7 6.5 15 4.5Z"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.6"
    />
    <circle cx="15" cy="15" r="3.3" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)

export const KeyLockIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 30 30" {...props}>
    <circle cx="10" cy="20" r="5" stroke="currentColor" strokeWidth="1.8" />
    <path d="m13.5 16.5 10.5-10.5M20 10l3 3M17.5 12.5l3 3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
  </svg>
)

export const DatabaseLgIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 24 24" {...props}>
    <ellipse cx="12" cy="5" rx="7.5" ry="2.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M4.5 5v14c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V5M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)

export const MagicWandIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path d="m2.5 11.5 8-8M8.5 2l1 1M11 4.5l1 1M3.5 5l.6 1.5 1.5.6-1.5.6L3.5 9.2l-.6-1.5-1.5-.6 1.5-.6Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" />
  </svg>
)

export const ListChecksIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path d="m1.5 4 1.3 1.3L5.5 2.6M1.5 9l1.3 1.3L5.5 7.6M7.5 4h5M7.5 9h5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" />
  </svg>
)

export const ShieldStarIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path d="M7 1.4 11.5 2.8v3.7c0 2.5-1.8 4.5-4.5 5.8-2.7-1.3-4.5-3.3-4.5-5.8V2.8L7 1.4Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.2" />
    <path d="m7 4.5.7 1.5 1.6.2-1.2 1.1.3 1.6L7 8.2 5.6 9l.3-1.6-1.2-1.1 1.6-.2L7 4.5Z" fill="currentColor" />
  </svg>
)

export const WrenchIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path d="M10.5 2.5a2.8 2.8 0 0 0-3.7 3.7L2 11l1 1 4.8-4.8a2.8 2.8 0 0 0 3.7-3.7L9.8 4.2 8.8 3.2l1.7-.7Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.2" />
  </svg>
)

export const PlayCircleIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
    <path d="m6.8 5.8 3.5 2.2-3.5 2.2V5.8Z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.1" />
  </svg>
)

export const ChevronFlowIcon: HomeSvgIcon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="M5 3.5 9.5 8 5 12.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
  </svg>
)
