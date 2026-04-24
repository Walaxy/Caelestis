import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './IconButton.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  label: string
  tone?: 'ghost' | 'soft' | 'primary'
  size?: 'sm' | 'md' | 'lg'
}

export function IconButton({
  children,
  className,
  label,
  size = 'md',
  tone = 'soft',
  type = 'button',
  ...props
}: Props) {
  const classNames = ['icon-button', `icon-button--${tone}`, `icon-button--${size}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} aria-label={label} className={classNames} {...props}>
      {children}
    </button>
  )
}
