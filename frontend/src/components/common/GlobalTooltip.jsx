import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const TOOLTIP_ID = 'app-global-tooltip'
const SHOW_DELAY_MS = 350
const EDGE_GAP = 10

function getTooltipPosition(element) {
  const rect = element.getBoundingClientRect()
  const width = Math.min(280, window.innerWidth - EDGE_GAP * 2)
  const centerX = rect.left + rect.width / 2
  const left = Math.max(EDGE_GAP, Math.min(centerX - width / 2, window.innerWidth - width - EDGE_GAP))
  const top = rect.top >= 64 ? rect.top - 10 : rect.bottom + 10

  return {
    left,
    top,
    transform: rect.top >= 64 ? 'translateY(-100%)' : 'none',
    arrowSide: rect.top >= 64 ? 'bottom' : 'top',
    arrowLeft: Math.max(14, Math.min(centerX - left, width - 14)),
  }
}

export default function GlobalTooltip() {
  const [tooltip, setTooltip] = useState(null)
  const activeTargetRef = useRef(null)
  const showTimerRef = useRef(null)

  useEffect(() => {
    const clearPending = () => {
      if (showTimerRef.current) {
        window.clearTimeout(showTimerRef.current)
        showTimerRef.current = null
      }
    }

    const hideTooltip = (restoreTitle = true) => {
      clearPending()
      const activeTarget = activeTargetRef.current
      if (activeTarget) {
        if (restoreTitle && activeTarget.dataset.globalTooltipTitle) {
          activeTarget.setAttribute('title', activeTarget.dataset.globalTooltipTitle)
        }
        if (activeTarget.dataset.globalTooltipDescribedBy) {
          activeTarget.setAttribute('aria-describedby', activeTarget.dataset.globalTooltipDescribedBy)
        } else {
          activeTarget.removeAttribute('aria-describedby')
        }
        delete activeTarget.dataset.globalTooltipTitle
        delete activeTarget.dataset.globalTooltipDescribedBy
      }
      activeTargetRef.current = null
      setTooltip(null)
    }

    const showTooltip = (target) => {
      if (!(target instanceof Element)) return
      const title = target.getAttribute('title') || target.dataset.globalTooltipTitle
      if (!title?.trim()) return
      if (activeTargetRef.current === target) return

      hideTooltip()
      target.dataset.globalTooltipTitle = title
      target.dataset.globalTooltipDescribedBy = target.getAttribute('aria-describedby') || ''
      target.removeAttribute('title')
      const describedBy = target.dataset.globalTooltipDescribedBy
      target.setAttribute('aria-describedby', [describedBy, TOOLTIP_ID].filter(Boolean).join(' '))
      activeTargetRef.current = target

      showTimerRef.current = window.setTimeout(() => {
        if (activeTargetRef.current !== target) return
        setTooltip({
          text: title.trim(),
          position: getTooltipPosition(target),
        })
      }, SHOW_DELAY_MS)
    }

    const onPointerOver = (event) => {
      const target = event.target instanceof Element ? event.target.closest('[title], [data-global-tooltip-title]') : null
      if (target) showTooltip(target)
    }

    const onPointerOut = (event) => {
      const activeTarget = activeTargetRef.current
      if (!activeTarget || !(event.target instanceof Node) || !activeTarget.contains(event.target)) return
      if (event.relatedTarget instanceof Node && activeTarget.contains(event.relatedTarget)) return
      hideTooltip()
    }

    const onFocusIn = (event) => {
      const target = event.target instanceof Element ? event.target.closest('[title], [data-global-tooltip-title]') : null
      if (target) showTooltip(target)
    }

    const onFocusOut = (event) => {
      const activeTarget = activeTargetRef.current
      if (!activeTarget || !(event.target instanceof Node) || !activeTarget.contains(event.target)) return
      if (event.relatedTarget instanceof Node && activeTarget.contains(event.relatedTarget)) return
      hideTooltip()
    }

    const onWindowChange = () => {
      const activeTarget = activeTargetRef.current
      if (!activeTarget) return
      setTooltip((current) => current ? { ...current, position: getTooltipPosition(activeTarget) } : current)
    }

    document.addEventListener('pointerover', onPointerOver, true)
    document.addEventListener('pointerout', onPointerOut, true)
    document.addEventListener('focusin', onFocusIn, true)
    document.addEventListener('focusout', onFocusOut, true)
    window.addEventListener('scroll', onWindowChange, true)
    window.addEventListener('resize', onWindowChange)

    return () => {
      document.removeEventListener('pointerover', onPointerOver, true)
      document.removeEventListener('pointerout', onPointerOut, true)
      document.removeEventListener('focusin', onFocusIn, true)
      document.removeEventListener('focusout', onFocusOut, true)
      window.removeEventListener('scroll', onWindowChange, true)
      window.removeEventListener('resize', onWindowChange)
      hideTooltip()
    }
  }, [])

  if (!tooltip || typeof document === 'undefined') return null

  return createPortal(
    <div
      id={TOOLTIP_ID}
      role="tooltip"
      className={`app-global-tooltip app-global-tooltip--${tooltip.position.arrowSide}`}
      style={{
        left: tooltip.position.left,
        top: tooltip.position.top,
        transform: tooltip.position.transform,
        '--tooltip-arrow-left': `${tooltip.position.arrowLeft}px`,
      }}
    >
      {tooltip.text}
    </div>,
    document.body,
  )
}
