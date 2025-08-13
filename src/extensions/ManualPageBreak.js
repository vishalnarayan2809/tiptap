import { Node } from '@tiptap/core'
import { Plugin } from 'prosemirror-state'

// ManualPageBreak creates a spacer that fills the remaining vertical space
// in the current page so that the following content starts at the top of
// the next automatically created page by PaginationPlus.
export const ManualPageBreak = Node.create({
  name: 'manualPageBreak',
  group: 'block',
  atom: true,
  selectable: false,
  draggable: false,
  isolating: true,

  addOptions() {
    return {
      pageHeight: 842,
      pageHeaderHeight: 50, // header + footer heights used by pagination
      pageGap: 20,
      debug: false,
      autoScroll: true,
      scrollDelay: 120,
    }
  },

  parseHTML() {
    return [ { tag: 'div[data-manual-page-break]' } ]
  },

  // TipTap v2 does not pass options into renderHTML args; use this.options
  renderHTML({ HTMLAttributes }) {
    // Invisible spacer; height is applied dynamically by plugin
    return [
      'div',
      {
        ...HTMLAttributes,
        'data-manual-page-break': 'true',
        class: 'manual-page-break-spacer',
        style: this.options.debug ? 'outline:1px dashed #60a5fa;background:rgba(96,165,250,0.08);' : 'height:0;',
        contenteditable: 'false'
      }
    ]
  },

  addCommands() {
    return {
      // Inserts the manual page break as its own block and appends a fresh paragraph
      // to keep the cursor in a valid editable textblock (prevents RangeError in scrollToSelection)
      addManualPageBreak: () => ({ chain }) => {
        const editor = this.editor
        return chain()
          .insertContent([
            { type: this.name },
            { type: 'paragraph' }
          ])
          .command(() => {
            // Allow layout & pagination plugin to render pages before measuring
            setTimeout(() => {
              editor.commands.focus()
              if (this.options.autoScroll) {
                editor.commands.scrollIntoView()
              }
            }, this.options.scrollDelay)
            return true
          })
          .run()
      }
    }
  },

  addProseMirrorPlugins() {
    const recalc = (view, options) => {
      const root = view.dom.closest('.rm-with-pagination') || view.dom.closest('#editor') || view.dom.parentElement
      if (!root) return
      const spacers = root.querySelectorAll('.manual-page-break-spacer')
      if (!spacers.length) return

      const { pageHeight, pageHeaderHeight, pageGap } = options
      const usable = pageHeight - (pageHeaderHeight * 2)

      spacers.forEach(spacer => {
        const pageEl = spacer.closest('.rm-page') || spacer.closest('[data-rm-page]')
        // If page element not found, we fallback to approximate calc
        if (!pageEl) {
          const top = spacer.getBoundingClientRect().top - root.getBoundingClientRect().top
          const pageIndex = Math.floor(top / (pageHeight + pageGap))
          const pageStart = pageIndex * (pageHeight + pageGap)
          const usedApprox = top - pageStart - pageHeaderHeight
          const remainingApprox = usable - usedApprox
          spacer.style.height = remainingApprox > 0 ? remainingApprox + 'px' : '0px'
          return
        }

        const spacerRect = spacer.getBoundingClientRect()
        const pageRect = pageEl.getBoundingClientRect()
        const used = spacerRect.top - pageRect.top - pageHeaderHeight
        const remaining = usable - used
        // Guarantee at least 0; if negative we already overflowed so collapse
        spacer.style.height = remaining > 0 ? remaining + 'px' : '0px'
        if (options.debug) {
          spacer.setAttribute('data-remaining', String(remaining))
          spacer.setAttribute('data-used', String(used))
        }
      })
    }

    return [
      new Plugin({
        view: (view) => {
          // Initial double-pass to wait pagination layout
          setTimeout(() => recalc(view, this.options), 50)
          setTimeout(() => recalc(view, this.options), 120)
          return {
            update: () => {
              // Debounce successive updates within same frame
              if (this._recalcRaf) cancelAnimationFrame(this._recalcRaf)
              this._recalcRaf = requestAnimationFrame(() => recalc(view, this.options))
            }
          }
        }
      })
    ]
  }
})

export default ManualPageBreak
