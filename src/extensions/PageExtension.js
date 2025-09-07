// PageExtension - Custom TipTap extension for persistent document pagination
// Provides automatic page breaking, headers/footers, and document structure persistence

import { Node, mergeAttributes } from '@tiptap/core'
import { Plugin, PluginKey } from 'prosemirror-state'
import { TextSelection } from 'prosemirror-state'
import { v4 as uuid } from 'uuid'
import Document from '@tiptap/extension-document'

/**
 * PageExtension - Advanced pagination system for TipTap
 * 
 * Key Features:
 * - Persistent page structure (pages are real document nodes)
 * - Automatic content overflow detection and redistribution
 * - Headers and footers with dynamic content support (page numbers, etc.)
 * - A4 page dimensions with configurable margins
 * - DOM-based content measurement for accurate pagination
 * - Export-stable structure (pages persist in saved documents)
 * 
 * Technical Implementation:
 * - Uses ProseMirror plugins for real-time DOM monitoring
 * - Measures rendered content height to detect page overflow
 * - Automatically creates new pages and redistributes content
 * - Maintains page numbering and document integrity
 * - Provides manual page break functionality
 * 
 * This extension replaces the default document structure to enable
 * page-based content organization instead of flat content flow.
 */
export const Page = Node.create({
  name: 'page',
  group: 'pageWrapper', // Groups pages as wrapper elements
  content: 'block*', // Can contain any block-level content
  isolating: true, // Prevents content from bleeding between pages
  defining: true, // Makes this node a structural boundary
  selectable: false, // Users can't select entire pages directly

  /**
   * Page Extension Configuration Options
   * 
   * Defines the page layout, dimensions, and behavior:
   * - Page dimensions based on A4 paper at 72 DPI
   * - Margin settings for proper content spacing
   * - Header and footer configuration with dynamic content
   * - Pagination behavior controls
   */
  addOptions() {
    return {
      pageHeight: 842, // A4 height at 72 DPI (11.7" * 72)
      pageWidth: 595, // A4 width at 72 DPI (8.3" * 72)
      marginTop: 20, // Top margin in pixels
      marginBottom: 20, // Bottom margin in pixels
      marginLeft: 20, // Left margin in pixels
      marginRight: 20, // Right margin in pixels
      headerHeight: 50, // Reserved space for headers
      footerHeight: 40, // Reserved space for footers
      headerLeft: '', // Left-aligned header text
      headerRight: '', // Right-aligned header text
      footerLeft: 'Page {page}', // Left-aligned footer (supports {page} placeholder)
      footerRight: '', // Right-aligned footer text
      autoPaginate: true, // Enable automatic content overflow handling
      debug: false, // Debug mode for development
      maxReflowIterations: 10, // Prevent infinite pagination loops
    }
  },

  /**
   * Page Node Attributes
   * 
   * Defines the data stored with each page node:
   * - Unique ID for page identification
   * - Page number for sequential ordering
   * - HTML attribute mapping for persistence
   */
  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: el => el.getAttribute('data-page-id'),
        renderHTML: attrs => ({ 'data-page-id': attrs.id || uuid() })
      },
      pageNumber: {
        default: 1,
        parseHTML: el => parseInt(el.getAttribute('data-page-number') || '1', 10),
        renderHTML: attrs => ({ 'data-page-number': attrs.pageNumber })
      }
    }
  },

  parseHTML() { return [{ tag: 'div[data-type="page"]' }] },

  renderHTML({ HTMLAttributes, node }) {
    const attrs = mergeAttributes(HTMLAttributes, { 'data-type': 'page', class: 'doc-page' })
    const headerLeft = this.options.headerLeft || ''
    const headerRight = this.options.headerRight || ''
    const footerLeft = this.options.footerLeft || ''
    const footerRight = this.options.footerRight || ''
    
    // Get page number from the data-page-number attribute that should be set by renderHTML attrs
    const pageNum = attrs['data-page-number'] || HTMLAttributes.pageNumber || node?.attrs?.pageNumber || 1
    const subst = t => t.replace(/\{page\}/g, String(pageNum))
    return ['div', attrs,
      ['div', { class: 'doc-page-header' },
        ['div', { class: 'header-left' }, subst(headerLeft)],
        ['div', { class: 'header-right' }, subst(headerRight)],
      ],
      ['div', { class: 'doc-page-body' }, 0],
      ['div', { class: 'doc-page-footer' },
        ['div', { class: 'footer-left' }, subst(footerLeft)],
        ['div', { class: 'footer-right' }, subst(footerRight)],
      ],
    ]
  },

  addCommands() {
    return {
      addPageAfter: () => ({ state, dispatch, chain }) => {
        const { selection } = state
        const $pos = selection.$from
        let pageDepth = null
        for (let d = $pos.depth; d >= 0; d--) {
            if ($pos.node(d).type.name === this.name) { pageDepth = d; break }
        }
        if (pageDepth == null) return false
        const pageNode = $pos.node(pageDepth)
        const pagePos = $pos.before(pageDepth)
        const newPageNumber = (pageNode.attrs.pageNumber || 1) + 1
        const para = state.schema.nodes.paragraph.createAndFill()
        const newPage = this.type.create({ id: uuid(), pageNumber: newPageNumber }, para ? [para] : [])
        const insertPos = pagePos + pageNode.nodeSize
        const tr = state.tr.insert(insertPos, newPage)
          .setMeta('paginate:renumber', true)
          .setMeta('addToHistory', true)
        
        // Move cursor to the beginning of the new page (inside the paragraph)
        const newPageStart = insertPos + 1 // Start of new page content
        const newCursorPos = newPageStart + 1 // Inside the paragraph
        
        // Use TextSelection for better cursor positioning
        const $newPos = tr.doc.resolve(newCursorPos)
        if ($newPos.parent.type.name === 'paragraph') {
          tr.setSelection(TextSelection.create(tr.doc, newCursorPos))
        } else {
          tr.setSelection(TextSelection.near($newPos))
        }
        
        if (dispatch) {
          dispatch(tr)
          // Schedule scroll to new page after DOM updates and focus
          setTimeout(() => {
            this.editor.commands.focus()
            // Find the new page DOM element and scroll to it
            const editorDom = this.editor.view.dom
            const newPageEl = editorDom.querySelector(`[data-page-number="${newPageNumber}"]`)
            if (newPageEl) {
              newPageEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
            } else {
              this.editor.commands.scrollIntoView()
            }
          }, 150)
        }
        return true
      },
      insertPageBreak: () => ({ state, dispatch, chain }) => {
        // Implement directly to avoid transaction mismatch
        const { selection } = state
        const $pos = selection.$from
        let pageDepth = null
        for (let d = $pos.depth; d >= 0; d--) {
            if ($pos.node(d).type.name === this.name) { pageDepth = d; break }
        }
        if (pageDepth == null) return false
        const pageNode = $pos.node(pageDepth)
        const pagePos = $pos.before(pageDepth)
        const newPageNumber = (pageNode.attrs.pageNumber || 1) + 1
        const para = state.schema.nodes.paragraph.createAndFill()
        const newPage = this.type.create({ id: uuid(), pageNumber: newPageNumber }, para ? [para] : [])
        const insertPos = pagePos + pageNode.nodeSize
        const tr = state.tr.insert(insertPos, newPage)
          .setMeta('paginate:renumber', true)
          .setMeta('addToHistory', true)
        
        // Move cursor to the beginning of the new page (inside the paragraph)
        const newPageStart = insertPos + 1 // Start of new page content
        const newCursorPos = newPageStart + 1 // Inside the paragraph
        
        // Use TextSelection for better cursor positioning
        const $newPos = tr.doc.resolve(newCursorPos)
        if ($newPos.parent.type.name === 'paragraph') {
          tr.setSelection(TextSelection.create(tr.doc, newCursorPos))
        } else {
          tr.setSelection(TextSelection.near($newPos))
        }
        
        if (dispatch) {
          dispatch(tr)
          // Schedule scroll to new page after DOM updates and focus
          setTimeout(() => {
            this.editor.commands.focus()
            // Find the new page DOM element and scroll to it
            const editorDom = this.editor.view.dom
            const newPageEl = editorDom.querySelector(`[data-page-number="${newPageNumber}"]`)
            if (newPageEl) {
              newPageEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
            } else {
              this.editor.commands.scrollIntoView()
            }
          }, 150)
        }
        return true
      },
    }
  },

  addProseMirrorPlugins() {
    const pluginKey = new PluginKey('page-autopaginate')
    const me = this

    function reflow(view) {
      // Safety check: ensure view is properly initialized
      if (!view || !view.state || !view.docView || !view.dom) {
        return
      }
      
      // Additional check: ensure view is mounted and connected to DOM
      if (!view.dom.isConnected || !view.dom.offsetParent) {
        return
      }
      
      const state = view.state
      const schema = state.schema
      const pageType = schema.nodes[me.name]
      if (!pageType) return
      
      // Calculate maximum content height per page with a small buffer to account for layout shifts
      const maxBodyHeight = me.options.pageHeight - me.options.marginTop - me.options.marginBottom - me.options.headerHeight - me.options.footerHeight - 10
      
      // Begin transaction
      let tr = state.tr
      let changed = false
      let iterations = 0

      const ensureAtLeastOnePage = () => {
        if (state.doc.childCount === 0 || state.doc.firstChild.type !== pageType) {
          const para = schema.nodes.paragraph.createAndFill()
          const page = pageType.create({ id: uuid(), pageNumber: 1 }, para ? [para] : [])
          tr = tr.insert(0, page)
          changed = true
        }
      }

      const renumber = () => {
        let idx = 1
        tr.doc.descendants((node, pos) => {
          if (node.type === pageType) {
            if (node.attrs.pageNumber !== idx) {
              tr = tr.setNodeMarkup(pos, undefined, { ...node.attrs, pageNumber: idx })
              changed = true
            }
            idx++
          }
        })
      }

      // Make sure we start with at least one page
      ensureAtLeastOnePage()

      // Perform pagination iterations to split overflowing content
      while (iterations < me.options.maxReflowIterations) {
        iterations++
        let overflow = false
        const docNow = tr.doc
        
        // Process each page node to check for overflow
        docNow.descendants((node, pos) => {
          if (node.type !== pageType) return true
          if (overflow) return false
          
          // Safety check: ensure we can access DOM before proceeding
          try {
            const dom = view.nodeDOM(pos)
            if (!(dom instanceof HTMLElement)) return true
            
            const body = dom.querySelector('.doc-page-body')
            if (!body) return true
            
            // Get actual rendered height to compare with max height
            const bodyHeight = body.scrollHeight
            
            // Check if this page exceeds our calculated max height
            if (bodyHeight <= maxBodyHeight) return true
            
            // Enhanced split point determination using offsetHeight for accuracy
            const children = Array.from(body.children)
            let cum = 0, splitIndex = children.length
            
            // Track cumulative height and find where we exceed the page height
            for (let i = 0; i < children.length; i++) {
              const el = children[i]
              // Use offsetHeight which is more reliable than getBoundingClientRect for this purpose
              const h = el.offsetHeight || el.getBoundingClientRect().height
              
              // Skip elements with no height
              if (h === 0) continue
              
              cum += h
              if (cum > maxBodyHeight) { 
                splitIndex = i; 
                break;
              }
            }
            
            // If no split point found, or we'd split after all content, move to next page
            if (splitIndex === 0 || splitIndex === children.length) {
              // If split would be at first element, we need to force split inside that element
              // This handles case of a single large element exceeding page height
              if (splitIndex === 0 && children.length > 0 && children[0].offsetHeight > maxBodyHeight) {
                // Content is too large for a page - we need to handle this case differently
                // For now, we'll allow it to overflow rather than create empty pages
                console.warn('Content block exceeds maximum page height', children[0])
                return true
              }
              if (splitIndex === children.length) return true
            }
            
            // Calculate position in the document model based on the split index
            let offset = 0, childIndex = 0
            for (let i = 0; i < node.childCount; i++) {
              if (childIndex === splitIndex) break
              offset += node.child(i).nodeSize
              childIndex++
            }
            
            // Calculate positions for the split
            const pageStart = pos
            const innerStart = pageStart + 1
            const splitFrom = innerStart + offset
            const pageEnd = pageStart + node.nodeSize
            
            // Get the content that will move to the new page
            const slice = tr.doc.slice(splitFrom, pageEnd - 1).content
            
            // Skip if there's no content to move
            if (!slice || slice.childCount === 0) return true
            
            // Create a new page with the overflow content
            const newPage = pageType.create({ 
              id: uuid(), 
              pageNumber: (node.attrs.pageNumber || 1) + 1 
            }, slice)
            
            // Delete overflow content from current page
            tr = tr.delete(splitFrom, pageEnd - 1)
            
            // Get updated node after deletion
            const updatedNode = tr.doc.nodeAt(pageStart)
            if (!updatedNode) return true
            
            // Insert the new page after the current one
            const insertPos = pageStart + updatedNode.nodeSize
            tr = tr.insert(insertPos, newPage)
            
            // Mark that changes were made
            changed = true
            overflow = true
            return false
          } catch (error) {
            // If DOM access fails, skip this page and continue
            console.warn('Pagination reflow error for page node:', error)
            return true
          }
        })
        
        // If no overflow was detected in this iteration, we're done
        if (!overflow) break
      }

      // Fix page numbering
      renumber()

      // Apply changes if any were made
      if (changed) {
        tr.setMeta('paginate:reflowing', true)
        view.dispatch(tr)
      }
    }

    return [new Plugin({
      key: pluginKey,
      state: {
        init: () => ({ reflowing: false, lastReflowTime: 0, skipNextReflow: false }),
        apply(tr, prev) {
          const isReflowing = tr.getMeta('paginate:reflowing')
          const isManual = tr.getMeta('paginate:renumber')
          return {
            reflowing: isReflowing || prev.reflowing,
            lastReflowTime: isReflowing ? Date.now() : prev.lastReflowTime,
            skipNextReflow: isManual || prev.skipNextReflow
          }
        }
      },
      view(editorView) {
        let initialized = false
        let reflowTimeout = null
        let mutationObserver = null
        
        const scheduleReflow = () => {
          if (!me.options.autoPaginate) return
          
          // Cancel any pending reflow
          if (reflowTimeout) {
            clearTimeout(reflowTimeout)
            reflowTimeout = null
          }
          
          const pluginState = pluginKey.getState(editorView.state)
          if (pluginState?.skipNextReflow) {
            // Reset the flag for next time
            editorView.dispatch(editorView.state.tr.setMeta('paginate:skipNextReflow', false))
            return
          }
          
          // Ensure view is properly initialized before first reflow
          if (!initialized) {
            initialized = true
            // Double delay to ensure DOM is ready
            reflowTimeout = setTimeout(() => {
              requestAnimationFrame(() => reflow(editorView))
            }, 200) // Increased initial delay for better stability
          } else {
            reflowTimeout = setTimeout(() => {
              requestAnimationFrame(() => reflow(editorView))
            }, 100) // Increased debounce time for better performance
          }
        }
        
        // Setup mutation observer to detect changes to DOM height
        const setupMutationObserver = () => {
          if (mutationObserver) mutationObserver.disconnect()
          
          mutationObserver = new MutationObserver((mutations) => {
            // Check if any mutation might affect layout
            const layoutAffecting = mutations.some(m => 
              m.type === 'childList' || 
              m.type === 'attributes' ||
              (m.type === 'characterData' && m.target.parentNode?.nodeName !== 'STYLE')
            )
            
            if (layoutAffecting) {
              scheduleReflow()
            }
          })
          
          // Observe the entire editor for changes
          if (editorView.dom) {
            mutationObserver.observe(editorView.dom, {
              childList: true,
              subtree: true,
              attributes: true,
              characterData: true
            })
          }
        }
        
        // Initial schedule with delay
        scheduleReflow()
        
        // Setup observer after DOM is ready
        setTimeout(() => {
          setupMutationObserver()
        }, 300)
        
        return { 
          update: (view, prevState) => {
            // Only reflow if document actually changed and not during manual operations
            if (view.state.doc !== prevState?.state?.doc) {
              const pluginState = pluginKey.getState(view.state)
              if (!pluginState?.reflowing) {
                scheduleReflow()
              }
            }
          },
          destroy: () => {
            if (reflowTimeout) clearTimeout(reflowTimeout)
            if (mutationObserver) mutationObserver.disconnect()
          }
        }
      }
    })]
  }
})

export const PagedDocument = Document.extend({ content: 'page+' })

export default Page
