import { useRef } from 'react'

export function RichTextMock({ id, value, onChange, placeholder }) {
  const areaRef = useRef(null)

  function wrapSelection(prefix, suffix = prefix) {
    const el = areaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const current = value || ''
    const selected = current.slice(start, end)
    const next = `${current.slice(0, start)}${prefix}${selected || 'text'}${suffix}${current.slice(end)}`
    onChange(next)
    window.requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + prefix.length, start + prefix.length + (selected || 'text').length)
    })
  }

  return (
    <div className="studio-richtext">
      <div className="studio-richtext__bar" role="toolbar" aria-label="Text formatting">
        <button type="button" className="studio-richtext__btn" onClick={() => wrapSelection('\n\n', '')}>
          Paragraph
        </button>
        <button type="button" className="studio-richtext__btn" onClick={() => wrapSelection('**')}>
          B
        </button>
        <button type="button" className="studio-richtext__btn" onClick={() => wrapSelection('*')}>
          I
        </button>
        <button type="button" className="studio-richtext__btn" onClick={() => wrapSelection('\n• ', '')}>
          • List
        </button>
        <button type="button" className="studio-richtext__btn" onClick={() => wrapSelection('[', '](https://)')}>
          ↗ Link
        </button>
      </div>
      <textarea
        ref={areaRef}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}
