// src/components/CustomSelect.jsx — Portal-rendered themed dropdown (never occluded by cards/modals)
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Search } from 'lucide-react'

function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Pilih opsi...',
  searchable = false,
  searchPlaceholder = 'Cari...',
  disabled = false,
  className = '',
  renderOption = null,
  renderValue = null,
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(-1)
  const [pos, setPos] = useState(null)

  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const searchRef = useRef(null)

  const selected = useMemo(
    () => options.find((o) => String(o.value) === String(value)),
    [options, value]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((o) =>
      `${o.label || ''} ${o.sub || ''} ${o.keywords || ''}`.toLowerCase().includes(q)
    )
  }, [options, query])

  const updatePos = () => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom - 12
    const spaceAbove = rect.top - 12
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow
    const width = Math.min(Math.max(rect.width, 230), window.innerWidth - 20)
    const left = Math.min(Math.max(10, rect.left), window.innerWidth - width - 10)
    const maxHeight = Math.max(140, Math.min(310, (openUp ? spaceAbove : spaceBelow) - 8))

    setPos({
      left,
      width,
      maxHeight,
      openUp,
      top: openUp ? undefined : rect.bottom + 6,
      bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
    })
  }

  useLayoutEffect(() => {
    if (!open) return
    updatePos()
    const onScrollOrResize = () => updatePos()
    window.addEventListener('resize', onScrollOrResize)
    window.addEventListener('scroll', onScrollOrResize, true)
    return () => {
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('scroll', onScrollOrResize, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDocClick = (e) => {
      const inTrigger = rootRef.current && rootRef.current.contains(e.target)
      const inMenu = menuRef.current && menuRef.current.contains(e.target)
      if (!inTrigger && !inMenu) {
        setOpen(false)
        setQuery('')
      }
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    if (open && searchable) {
      const t = setTimeout(() => searchRef.current?.focus(), 20)
      return () => clearTimeout(t)
    }
  }, [open, searchable])

  const pick = (val) => {
    onChange(val)
    setOpen(false)
    setQuery('')
    setActiveIdx(-1)
  }

  const onKeyDown = (e) => {
    if (disabled) return
    if (!open && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
      e.preventDefault()
      setOpen(true)
      setActiveIdx(0)
      return
    }
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => Math.min(filtered.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' && activeIdx >= 0 && filtered[activeIdx]) {
      e.preventDefault()
      pick(filtered[activeIdx].value)
    }
  }

  return (
    <div className={`cselect ${open ? 'open' : ''} ${disabled ? 'disabled' : ''} ${className}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="cselect-trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (disabled) return
          setOpen((o) => !o)
          setQuery('')
          setActiveIdx(-1)
        }}
        onKeyDown={onKeyDown}
      >
        <span className={`cselect-val ${!selected ? 'placeholder' : ''}`}>
          {selected ? (renderValue ? renderValue(selected) : selected.label) : placeholder}
        </span>
        <ChevronDown size={15} strokeWidth={2} className="cselect-chev" aria-hidden="true" />
      </button>

      {open && pos && createPortal(
        <div
          ref={menuRef}
          className="cselect-menu cselect-portal"
          role="listbox"
          style={{
            position: 'fixed',
            left: pos.left,
            width: pos.width,
            top: pos.top,
            bottom: pos.bottom,
            zIndex: 9999,
          }}
        >
          {searchable && (
            <div className="cselect-search">
              <Search size={14} aria-hidden="true" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActiveIdx(0) }}
                onKeyDown={onKeyDown}
                placeholder={searchPlaceholder}
              />
            </div>
          )}
          <div className="cselect-list" style={{ maxHeight: pos.maxHeight - (searchable ? 42 : 0) }}>
            {filtered.length === 0 ? (
              <div className="cselect-empty">Tidak ditemukan</div>
            ) : (
              filtered.map((opt, idx) => {
                const isSel = String(opt.value) === String(value)
                return (
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSel}
                    key={String(opt.value)}
                    className={`cselect-opt ${isSel ? 'selected' : ''} ${idx === activeIdx ? 'focused' : ''}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => pick(opt.value)}
                  >
                    <div className="cselect-opt-main">
                      {renderOption ? renderOption(opt, isSel) : (
                        <>
                          <span className="cselect-opt-label">{opt.label}</span>
                          {opt.sub && <span className="cselect-opt-sub">{opt.sub}</span>}
                        </>
                      )}
                    </div>
                    {isSel && <Check size={14} strokeWidth={2.4} className="cselect-check" aria-hidden="true" />}
                  </button>
                )
              })
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

export default CustomSelect
