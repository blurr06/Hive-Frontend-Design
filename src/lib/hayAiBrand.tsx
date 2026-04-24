import { Fragment, type CSSProperties, type ReactNode } from 'react'
import hayAiMark from '../assets/hay-ai-mark.png'

export type HayAiLogoVariant = 'light' | 'dark' | 'mono' | 'glow'

type LogoProps = {
  variant?: HayAiLogoVariant
  size?: number
  className?: string
  alt?: string
}

type LockupProps = {
  label: ReactNode
  variant?: HayAiLogoVariant
  size?: number
  className?: string
  labelClassName?: string
  showLogo?: boolean
}

function srcForVariant() {
  return hayAiMark
}

export function isHayAiLabel(label: string) {
  return /hay ai|hay-ai/i.test(label)
}

export function HayAiLogo({ variant = 'light', size = 18, className, alt = 'Hay AI logo' }: LogoProps) {
  return (
    <span
      className={`hayai-logo is-${variant}${className ? ` ${className}` : ''}`}
      style={{ '--hayai-size': `${size}px` } as CSSProperties}
      aria-hidden={alt ? undefined : true}
    >
      <img src={srcForVariant()} alt={alt} />
    </span>
  )
}

export function HayAiLockup({ label, variant = 'glow', size = 18, className, labelClassName, showLogo = true }: LockupProps) {
  return (
    <span className={`hayai-lockup${className ? ` ${className}` : ''}`}>
      {showLogo ? <HayAiLogo variant={variant} size={size} alt="" /> : null}
      <span className={`hayai-lockup-label${labelClassName ? ` ${labelClassName}` : ''}`}>{label}</span>
    </span>
  )
}

export function HayAiInlineText({
  text,
  variant = 'glow',
  size = 18,
  className,
  labelClassName,
}: {
  text: string
  variant?: HayAiLogoVariant
  size?: number
  className?: string
  labelClassName?: string
}) {
  const parts = text.split(/(Hay-AI|Hay AI)/gi).filter(Boolean)

  return (
    <span className={className}>
      {parts.map((part, index) => (
        <Fragment key={`${part}-${index}`}>
          {isHayAiLabel(part) ? (
            <HayAiLockup label={part} variant={variant} size={size} labelClassName={labelClassName} />
          ) : (
            part
          )}
        </Fragment>
      ))}
    </span>
  )
}
