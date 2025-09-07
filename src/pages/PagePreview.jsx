// PagePreview component - Read-only document preview with page navigation
// Displays paginated documents in a preview format similar to print layout

import { useOutletContext } from "react-router-dom"
import parse from "html-react-parser"
import "../assets/editorStyles.css"
import { useEffect, useRef, useState, useMemo } from "react"

/**
 * extractPages - Utility function to extract individual pages from document HTML
 * 
 * Purpose:
 * - Parses complete document HTML to find page nodes
 * - Returns array of individual page HTML for preview rendering
 * - Maintains page structure and content integrity
 * 
 * @param {string} html - Complete document HTML with page nodes
 * @returns {Array<string>} - Array of individual page HTML strings
 */
function extractPages(html) {
  if (!html) return []
  const container = document.createElement('div')
  container.innerHTML = html
  const pages = Array.from(container.querySelectorAll('div[data-type="page"]'))
  return pages.map(p => p.outerHTML)
}

/**
 * PagePreview Component - Document preview interface
 * 
 * Features:
 * - Read-only preview of paginated documents
 * - Scroll-based page navigation with visual indicators
 * - Automatic page visibility detection
 * - Responsive layout for different screen sizes
 * - Page counter showing current position
 * 
 * Use Cases:
 * - Preview documents before printing
 * - Review document layout and pagination
 * - Navigate through multi-page documents
 * - Quality assurance for document formatting
 */
export default function PagePreview() {
  const { html } = useOutletContext() // Get document HTML from parent route
  const pages = useMemo(() => extractPages(html), [html]) // Parse pages when HTML changes
  const previewRef = useRef(null) // Reference to scrollable preview container
  const [visibleIndex, setVisibleIndex] = useState(0) // Track currently visible page

  // Reset to first page when document changes
  useEffect(() => { setVisibleIndex(0) }, [pages.length])

  /**
   * Scroll tracking effect - Determines which page is currently visible
   * 
   * Implementation:
   * - Monitors scroll position in preview container
   * - Calculates distance from each page to viewport top
   * - Updates visible page index based on closest page
   * - Provides smooth navigation feedback
   */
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
