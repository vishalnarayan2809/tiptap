import { useOutletContext } from "react-router-dom"
import parse from "html-react-parser"
import "../assets/editorStyles.css"
import { useEffect, useRef, useState, useMemo } from "react"

// Extract page HTML blocks from persisted page nodes
function extractPages(html) {
  if (!html) return []
  const container = document.createElement('div')
  container.innerHTML = html
  const pages = Array.from(container.querySelectorAll('div[data-type="page"]'))
  return pages.map(p => p.outerHTML)
}

export default function PagePreview() {
  const { html } = useOutletContext()
  const pages = useMemo(() => extractPages(html), [html])
  const previewRef = useRef(null)
  const [visibleIndex, setVisibleIndex] = useState(0)

  useEffect(() => { setVisibleIndex(0) }, [pages.length])

  useEffect(() => {
    const el = previewRef.current
    if (!el) return
    const handler = () => {
      const viewTop = el.scrollTop
      let best = 0
      let bestDist = Infinity
      pages.forEach((_, i) => {
        const pageEl = document.getElementById(`preview-page-${i}`)
        if (!pageEl) return
        const offset = pageEl.offsetTop
        const dist = Math.abs(offset - viewTop)
        if (dist < bestDist) { bestDist = dist; best = i }
      })
      setVisibleIndex(best)
    }
    handler()
    el.addEventListener('scroll', handler, { passive: true })
    return () => el.removeEventListener('scroll', handler)
  }, [pages])

  return (
    <div className="page-preview-container">
      <div className="preview-content" ref={previewRef}>
        {pages.length ? pages.map((p, i) => (
          <div className="page-wrapper" id={`preview-page-${i}`} key={i}>
            <div className="preview-html">{parse(p)}</div>
          </div>
        )) : (
          <div className="page-wrapper"><div className="preview-html"><p>No content yet.</p></div></div>
        )}
        <div className="page-indicator">Page {pages.length ? visibleIndex + 1 : 0} of {pages.length || 0}</div>
      </div>
    </div>
  )
}
