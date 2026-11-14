import { useState } from 'react'
import { faqItems } from '../../../data/faq.js'
import FAQItem from './FAQItem.jsx'

export default function FAQSection() {
  const [openId, setOpenId] = useState(null)

  const handleToggle = (id) => {
    setOpenId((prevId) => (prevId === id ? null : id))
  }

  return (
    <section id="faq" className="w-full bg-white dark:bg-[#140C11] text-[#142B4D] dark:text-[#FCE7F0] py-20 sm:py-28 lg:py-32 border-t border-slate-100 dark:border-[#472B39] relative overflow-hidden scroll-mt-16 sm:scroll-mt-20">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 flex flex-col justify-between self-start lg:sticky lg:top-28 min-w-0">
            <div>

              <h2 className="text-3xl sm:text-4xl lg:text-[40px] xl:text-[42px] font-semibold tracking-tight text-[#142B4D] dark:text-[#FCE7F0] leading-[1.2] mb-4 sm:mb-5">
                Global booking, explained.
              </h2>
              <p className="text-slate-500 dark:text-[#D2AFC1] text-sm sm:text-base leading-relaxed max-w-sm font-normal mb-8 sm:mb-10">
                Clear answers for service teams and visitors booking across time zones.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col border-t border-blue-100 dark:border-[#472B39] min-w-0 w-full">
            {faqItems.map((item) => (
              <FAQItem
                key={item.id}
                item={item}
                isOpen={openId === item.id}
                onToggle={() => handleToggle(item.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
