import type { SVGProps } from 'react'

type Icon = (props: SVGProps<SVGSVGElement>) => JSX.Element

export const SearchIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <circle cx="9" cy="9" r="5.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="m13.4 13.4 3.2 3.2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
  </svg>
)

export const SparklesIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 24 24" {...props}>
    <path
      d="M12 3.5 13.7 8l4.3 1.7-4.3 1.7L12 16l-1.7-4.6L6 9.7 10.3 8 12 3.5Z"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.6"
    />
    <path d="m18.6 4.5.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z" fill="currentColor" />
    <path d="m5.3 15.8.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6.6-1.5Z" fill="currentColor" />
  </svg>
)

export const BellIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 24 24" {...props}>
    <path
      d="M7.5 17.5h9c-.9-1-.9-2.1-.9-4.7 0-2.7-1.6-4.8-3.6-5.3v-.8a1.1 1.1 0 1 0-2.2 0v.8c-2 .5-3.6 2.6-3.6 5.3 0 2.6 0 3.7-.9 4.7Z"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
    />
    <path d="M10 18.5a2 2 0 0 0 4 0" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
  </svg>
)

export const ChevronDownIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="m4 6 4 4 4-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
  </svg>
)

export const ChevronRightIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="m6 4 4 4-4 4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
  </svg>
)

export const ChevronLeftIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="m10 4-4 4 4 4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
  </svg>
)

export const ExternalLinkIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path d="M8.5 2h3.5v3.5M11.8 2.2 6.5 7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    <path d="M11 8.5V11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h2.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const DangerIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path d="M7 1.5 12.8 11.8H1.2L7 1.5Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    <path d="M7 5.8v3M7 10.3h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
  </svg>
)

export const ShieldTickIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path d="M7 1.4 11.5 2.8v3.7c0 2.5-1.8 4.5-4.5 5.8-2.7-1.3-4.5-3.3-4.5-5.8V2.8L7 1.4Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.3" />
    <path d="m5 6.9 1.5 1.5L9.4 5.4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" />
  </svg>
)

export const RoutingIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <circle cx="3" cy="3" r="1.6" stroke="currentColor" strokeWidth="1.3" />
    <circle cx="11" cy="11" r="1.6" stroke="currentColor" strokeWidth="1.3" />
    <path d="M4.6 3h4.4a2 2 0 0 1 2 2v4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.3" />
  </svg>
)

export const CloseIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 14 14" {...props}>
    <path d="m3.5 3.5 7 7M10.5 3.5l-7 7" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
  </svg>
)

export const HomeIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="M2.8 7 8 2.8 13.2 7v5.1a.9.9 0 0 1-.9.9H9.6V10H6.4v3H3.7a.9.9 0 0 1-.9-.9V7Z" fill="currentColor" />
  </svg>
)

export const CalendarIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <rect x="3.2" y="4.8" width="13.6" height="11.6" rx="2.2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M6.2 3.5v3M13.8 3.5v3M3.5 8.2h13" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const FilterIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <path d="M4 6h12M6.5 10h7M8.5 14h3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
  </svg>
)

export const SaveIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <path d="M5 3.5h8.5l3 3V16a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-11a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    <path d="M6.5 3.8v4h6v-4M7.5 12.2h5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const MoreIcon: Icon = (props) => (
  <svg fill="currentColor" viewBox="0 0 20 20" {...props}>
    <circle cx="5" cy="10" r="1.4" />
    <circle cx="10" cy="10" r="1.4" />
    <circle cx="15" cy="10" r="1.4" />
  </svg>
)

export const InfoIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
    <path d="M8 7v3.2M8 5.3h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const ExportIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <path d="M10 2.5v10M10 12.5l-3.5-3.5M10 12.5l3.5-3.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    <path d="M4 14v2.2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const ClockIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M10 6.7V10l2.3 1.6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const DetailsIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <path d="M4 5.5h7M4 10h7M4 14.5h5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    <rect x="12.2" y="4.2" width="3.8" height="3.8" rx="1" stroke="currentColor" strokeWidth="1.4" />
    <path d="m11.8 13.6 1.6-1.6 2.1 2.1 2.4-2.4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const RunIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <path d="m6 5 9 5-9 5V5Z" fill="currentColor" />
  </svg>
)

export const LockIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <rect x="4.6" y="8" width="8.8" height="5.6" rx="1.2" stroke="currentColor" strokeWidth="1.3" />
    <path d="M6.7 8V6.5a2.3 2.3 0 0 1 4.6 0V8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.3" />
  </svg>
)

export const UsersIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <circle cx="6" cy="7" r="2" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="12" cy="7" r="2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M3.5 14c.7-1.6 2-2.4 4-2.4 2 0 3.3.8 4 2.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const ShieldIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <path d="M9 2.8 13.7 4.6v3.2c0 3-1.8 5.5-4.7 7.3-3-1.8-4.7-4.2-4.7-7.3V4.6L9 2.8Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const AuditIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <circle cx="9" cy="9" r="5.8" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="9" cy="9" r="2.2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M9 3v2M9 13v2M3 9h2M13 9h2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const AppsIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 24 20" {...props}>
    <rect x="1.5" y="1.5" width="8" height="8" stroke="currentColor" strokeWidth="1.5" />
    <rect x="14.5" y="1.5" width="8" height="8" stroke="currentColor" strokeWidth="1.5" />
    <rect x="1.5" y="11.5" width="8" height="8" stroke="currentColor" strokeWidth="1.5" />
    <rect x="14.5" y="11.5" width="8" height="8" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

export const TrendUpIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="m3 10 3.2-3.2 2.6 2.6L13 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    <path d="M10 5h3v3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const TrendDownIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="m3 6 3.2 3.2 2.6-2.6L13 11" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    <path d="M10 11h3V8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const WarningIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <path d="M10 3 18 17H2L10 3Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
    <path d="M10 8v4M10 14.5h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
  </svg>
)

export const CheckIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <path d="m4 9 3.4 3.4L14 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
  </svg>
)

export const EmailIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <rect x="2.5" y="4" width="13" height="10" rx="2" stroke="currentColor" strokeWidth="1.4" />
    <path d="m3 5 6 5 6-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const ShieldCheckIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <path d="M9 2 14.5 4v4.5c0 3.2-2.3 5.8-5.5 7.5-3.2-1.7-5.5-4.3-5.5-7.5V4L9 2Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    <path d="m6.5 9 2 2L12 7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const DatabaseIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <ellipse cx="9" cy="4" rx="5.5" ry="2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M3.5 4v10c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2V4M3.5 9c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

export const PlusIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
  </svg>
)

export const ZoomInIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="m10.5 10.5 3 3M5 7h4M7 5v4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const ZoomOutIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="m10.5 10.5 3 3M5 7h4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const ExpandIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 16 16" {...props}>
    <path d="M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const LogoutIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <path d="M8 3H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h4M12 6l3 3-3 3M15 9H7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const DocumentIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <path d="M4 2h6l4 4v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    <path d="M10 2v4h4M6 9h6M6 12h4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const PentestIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <path d="M9 2v3M9 13v3M2 9h3M13 9h3M4.2 4.2l2.1 2.1M11.7 11.7l2.1 2.1M4.2 13.8l2.1-2.1M11.7 6.3l2.1-2.1" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

export const ActivityIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <path d="M2 9h3l2-5 4 10 2-5h3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
  </svg>
)

export const WorkflowIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 18 18" {...props}>
    <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
    <rect x="11" y="11" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
    <path d="M7 4.5h4a2 2 0 0 1 2 2v5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
  </svg>
)

export const CollapseIcon: Icon = (props) => (
  <svg fill="none" viewBox="0 0 20 20" {...props}>
    <rect x="2.5" y="3.5" width="15" height="13" rx="2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M8 3.5v13" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)
