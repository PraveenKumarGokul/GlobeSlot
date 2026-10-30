import { Plus, Minus } from 'lucide-react'

export default function FAQItem({ item, isOpen, onToggle }) {
  const buttonId = `faq-trigger-${item.id}`
  const panelId = `faq-panel-${item.id}`

  return (
    <div className="border-b border-blue-100">
      <button
        type="button"
        id={buttonId}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="w-full py-5 sm:py-6 flex items-center justify-between text-left gap-4 group cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 rounded-lg"
      >
        <span className="text-base sm:text-[17px] font-medium text-[#142B4D] group-hover:text-blue-600 transition-colors wrap-break-word min-w-0 pr-2">
          {item.question}
        </span>
        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-50/80 group-hover:bg-blue-100/90 flex items-center justify-center shrink-0 transition-colors ml-auto">
          {isOpen ? (
            <Minus className="w-4 h-4 text-blue-600 stroke-2" />
          ) : (
            <Plus className="w-4 h-4 text-blue-600 stroke-2" />
          )}
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100 pb-5 sm:pb-6' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal pr-4 sm:pr-8 wrap-break-word">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  )
}
