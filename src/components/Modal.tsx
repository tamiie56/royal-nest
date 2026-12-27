import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export default function Modal({
  title,
  onClose,
  children,
  drawer,
  wide,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  drawer?: boolean
  wide?: boolean
}) {
  return (
    <div
      className={`fixed inset-0 z-40 flex bg-black/50 ${drawer ? 'justify-end' : 'items-center justify-center p-4'}`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${wide ? 'max-w-2xl' : 'max-w-md'} space-y-3 overflow-y-auto bg-white p-5 ${drawer ? 'h-full' : 'max-h-[90vh] rounded-xl'}`}
      >
        <div className="flex justify-between">
          <h3 className="font-brand text-2xl text-navy">{title}</h3>
          <button type="button" aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
