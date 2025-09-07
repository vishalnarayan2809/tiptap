// TipTap Component - Core rich text editor with advanced pagination features
// This is the heart of the application, providing a full-featured document editor
// with automatic pagination, headers/footers, tables, and export capabilities

import { EditorContent } from "@tiptap/react"
import { Editor } from '@tiptap/core'
import StarterKit from "@tiptap/starter-kit"
import Underline from "@tiptap/extension-underline"
import FontFamily from "@tiptap/extension-font-family"
import TextStyle from "@tiptap/extension-text-style"
// Custom font size extension for compatibility with current TipTap version
import FontSizeCompat from "../extensions/FontSizeCompat"
import { useState, useEffect } from "react"
import "../assets/editorStyles.css"
import "../assets/pagination.css"
// Table editing extensions for rich document creation
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
// Custom page extension for persistent pagination with headers/footers
import { Page, PagedDocument } from '../extensions/PageExtension'
// Document export utilities for PDF, HTML, and print functionality
import { printDocument, exportToPDF, exportToHTML } from '../utils/exportUtils'

// Utility function for generating unique IDs
const makeId = () => Math.random().toString(36).slice(2,10)

/**
 * TipTap Component - Advanced Rich Text Editor with Pagination
 * 
 * Core Features:
 * - Rich text editing with comprehensive formatting options
 * - Automatic pagination with configurable page dimensions
 * - Headers and footers with page numbering support
 * - Table creation and editing with cross-page support
 * - Font family and size controls
 * - Manual page break insertion
 * - Export to PDF, HTML, and print functionality
 * - Real-time content persistence
 * 
 * Technical Features:
 * - Controlled editor lifecycle for stability
 * - Custom page extension for document structure
 * - Error boundary integration for robustness
 * - Responsive design with mobile support
 * 
 * Props:
 * - onSubmit: Callback for document content changes
 * - initialContent: Starting content (HTML string or JSON)
 */
export default function Tiptap({ onSubmit, initialContent }) {
  // UI state management for formatting controls
  const [currentFontFamily, setCurrentFontFamily] = useState('')
  const [currentFontSize, setCurrentFontSize] = useState('16')
  const [, setForce] = useState({}) // Force re-render trigger for UI updates
  
  // Header and footer management state
  const [isHeaderFooterMode, setIsHeaderFooterMode] = useState(false)
  const [headerText, setHeaderText] = useState('Document Header')
  const [footerLeftText, setFooterLeftText] = useState('Page {page}')
  const [footerRightText, setFooterRightText] = useState('TipTap Editor')
  const [editingHeaderFooter, setEditingHeaderFooter] = useState(null) // Tracks which header/footer is being edited

  // Editor lifecycle management
  const [editorVersion, setEditorVersion] = useState(0) // Triggers controlled editor rebuild
  const [editor, setEditor] = useState(null) // Current editor instance

  /**
   * buildExtensions - Configures all TipTap extensions for the editor
   * 
   * Extension Configuration:
   * - PagedDocument: Replaces default document to support page-based structure
   * - StarterKit: Basic editing features (bold, italic, lists, etc.)
   * - Text formatting: Underline, font family, font size controls
   * - Tables: Full table editing with headers and resizing
   * - Page: Custom pagination with A4 dimensions and header/footer support
   * 
   * Returns: Array of configured TipTap extensions
   */
  const buildExtensions = () => [
    // Custom document replacement to enable page-based content structure
    PagedDocument,
    // Core editing features with document replacement disabled
    StarterKit.configure({ underline: false, document: false }),
    Underline,
    TextStyle,
    FontFamily.configure({ types: ['textStyle'] }),
    FontSizeCompat,
    // Table editing suite for rich document creation
    Table.configure({ resizable: false }),
    TableRow,
    TableCell,
    TableHeader,
    // Custom page extension with A4 configuration and header/footer support
    Page.configure({
      pageHeight: 842, // A4 height at 72dpi (standard print dimensions)
      pageWidth: 595, // A4 width at 72dpi
      marginTop: 20,
      marginBottom: 20,
      marginLeft: 20,
      marginRight: 20,
      headerHeight: 50, // Space reserved for header content
      footerHeight: 40, // Space reserved for footer content
      headerLeft: headerText,
      headerRight: new Date().toLocaleDateString(), // Dynamic date
      footerLeft: footerLeftText, // Supports {page} placeholder
      footerRight: footerRightText,
      autoPaginate: true, // Automatic content overflow handling
      debug: false,
      maxReflowIterations: 10, // Prevents infinite pagination loops
    })
  ]

  /**
   * wrapJsonDoc - Ensures document content is properly structured with page nodes
   * 
   * Purpose:
   * - Converts legacy content to page-based structure
   * - Handles both JSON and empty content scenarios
   * - Maintains document integrity for pagination system
   * 
   * @param {Object} json - Document JSON structure
   * @returns {Object} - Properly wrapped document with page nodes
   */
  const wrapJsonDoc = (json) => {
    const makePage = (inner) => ({ 
      type: 'page', 
      attrs: { id: Math.random().toString(36).slice(2), pageNumber: 1 }, 
      content: inner 
    })
    
    // Handle empty or invalid documents
    if (!json || json.type !== 'doc') 
      return { type: 'doc', content: [ makePage([{ type: 'paragraph' }]) ] }
    
    // Document already has page structure
    if (json.content?.some(n => n.type === 'page')) 
      return json
    
    // Wrap existing content in page structure
    return { type: 'doc', content: [ makePage(json.content || [{ type: 'paragraph' }]) ] }
  }

  /**
   * Editor Lifecycle Management Effect
   * 
   * Manages controlled creation and destruction of editor instances
   * Triggered by editorVersion changes (e.g., header/footer updates)
   * Preserves content across rebuilds and handles initialization
   */
  useEffect(() => {
    // Preserve current content before rebuilding
    const previousRaw = editor ? editor.getJSON() : (initialContent || '')
    const previousContent = typeof previousRaw === 'string' ? wrapJsonDoc(null) : wrapJsonDoc(previousRaw)
    
    // Clean up existing editor instance
    if (editor) {
      editor.destroy()
    }
    
    try {
      const newEditor = new Editor({
        extensions: buildExtensions(),
        content: previousContent,
        editorProps: {
          attributes: {
            class: "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px] px-10"
          }
        },
        // Update UI state when editor gains focus
        onFocus: ({ editor }) => {
          const attrs = editor.getAttributes('textStyle')
          setCurrentFontFamily(attrs.fontFamily || '')
          setCurrentFontSize((attrs.fontSize || '16px').replace('px',''))
        },
        // Update UI state when selection changes (toolbar synchronization)
        onSelectionUpdate: ({ editor }) => {
          const attrs = editor.getAttributes('textStyle')
          setCurrentFontFamily(attrs.fontFamily || '')
          setCurrentFontSize((attrs.fontSize || '16px').replace('px',''))
          setForce({}) // Force UI re-render for button states
        },
        // Update UI state when content changes
        onUpdate: ({ editor }) => {
          const attrs = editor.getAttributes('textStyle')
          setCurrentFontFamily(attrs.fontFamily || '')
          setCurrentFontSize((attrs.fontSize || '16px').replace('px',''))
          setForce({}) // Force UI re-render for button states
        }
      })
      setEditor(newEditor)
      
      // Handle initial HTML content loading
      if (typeof initialContent === 'string' && initialContent.length) {
        const hasPageNodes = /data-type=["']page["']/.test(initialContent)
        const html = hasPageNodes ? initialContent : `<div data-type="page" data-page-number="1">${initialContent}</div>`
        try { 
          newEditor.commands.setContent(html, false) 
        } catch(e) { 
          console.error('Failed to set initial HTML content', e) 
        }
      }
      
      // Cleanup function for component unmount
      return () => { newEditor && newEditor.destroy() }
    } catch (error) {
      console.error('Failed to create TipTap editor:', error)
      setEditor(null)
      return () => {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorVersion])

  // Content submission handler - passes current HTML to parent component
  function handleSubmit() {
    if (editor) {
      onSubmit(editor.getHTML())
    }
  }

  // Font formatting functions - Handle text style changes with validation
  function handleFontFamilyChange(fontFamily){
    if(!editor) return
    if(fontFamily === "") 
      editor.chain().focus().unsetFontFamily().run()
    else 
      editor.chain().focus().setFontFamily(fontFamily).run()
  }
  
  function handleFontSizeChange(fontSize){
    if(!editor) return
    if(fontSize === "") 
      editor.chain().focus().unsetFontSize().run()
    else 
      editor.chain().focus().setFontSize(fontSize + 'px').run()
    setCurrentFontSize(fontSize)
  }
  
  // Font size adjustment functions with bounds checking
  function increaseFontSize(){
    const currentSize = parseInt(currentFontSize) || 16
    const newSize = Math.min(currentSize + 2, 72) // Max 72px
    handleFontSizeChange(newSize.toString())
  }
  
  function decreaseFontSize(){
    const currentSize = parseInt(currentFontSize) || 16
    const newSize = Math.max(currentSize - 2, 8) // Min 8px
    handleFontSizeChange(newSize.toString())
  }

  // Utility functions for safe editor operations
  const can = (fn) => editor ? fn(editor) : false // Safe capability checking
  const runFormat = (chain) => { // Safe formatting execution with UI update
    if(!editor) return
    chain(editor.chain().focus()).run()
    setForce({}) // Trigger UI refresh
  }

  /**
   * Table Management Functions
   * 
   * Provides comprehensive table editing capabilities:
   * - Table creation with headers
   * - Row and column manipulation
   * - Safe operation handling with editor validation
   */
  
  // Creates a new 3x3 table with header row
  const insertTable = () => {
    if (!editor) return
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
  }

  // Column manipulation functions
  const addColumnBefore = () => {
    if (!editor) return
    editor.chain().focus().addColumnBefore().run()
  }

  const addColumnAfter = () => {
    if (!editor) return
    editor.chain().focus().addColumnAfter().run()
  }

  // Row manipulation functions
  const addRowBefore = () => {
    if (!editor) return
    editor.chain().focus().addRowBefore().run()
  }

  const addRowAfter = () => {
    if (!editor) return
    editor.chain().focus().addRowAfter().run()
  }

  // Table deletion function
  const deleteTable = () => {
    if (!editor) return
    editor.chain().focus().deleteTable().run()
  }

  /**
   * Header and Footer Management Functions
   * 
   * Handles the editing mode for headers and footers:
   * - Toggle editing interface
   * - Apply changes and rebuild editor with new configuration
   * - Support for dynamic page numbering and custom text
   */
  
  // Toggles header/footer editing mode and resets editing state
  const toggleHeaderFooterMode = () => {
    setIsHeaderFooterMode(!isHeaderFooterMode)
    setEditingHeaderFooter(null)
  }

  // Applies header/footer changes by triggering editor rebuild
  const saveHeaderFooterChanges = () => {
    setEditorVersion(v => v + 1) // Triggers useEffect to rebuild editor with new settings
    setEditingHeaderFooter(null)
    setIsHeaderFooterMode(false)
  }

  /**
   * Pagination Functions
   * 
   * Manual page break insertion for user-controlled pagination
   * Works alongside automatic pagination system
   */
  
  // Inserts a manual page break at current cursor position
  const addPageBreak = () => {
    if (!editor) return
    editor.chain().focus().insertPageBreak().run()
  }

  /**
   * addSampleContent - Inserts comprehensive sample document content
   * 
   * Purpose:
   * - Demonstrates all editor features and capabilities
   * - Tests pagination across multiple content types
   * - Shows table handling, lists, formatting, and code blocks
   * - Provides immediate content for testing and demonstration
   */
  const addSampleContent = () => {
    if (!editor) return
    const sampleContent = `
      <h1>Document Title with Pagination</h1>
      <p>This is a sample document to demonstrate the pagination features with headers, footers, and page numbers using the TipTap Pagination Plus extension.</p>
      
      <h2>Table Example</h2>
      <p>Tables will automatically split across pages when they exceed the page height:</p>
      <table>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Department</th>
          <th>Position</th>
        </tr>
        <tr>
          <td>John Doe</td>
          <td>john@example.com</td>
          <td>Engineering</td>
          <td>Senior Developer</td>
        </tr>
        <tr>
          <td>Jane Smith</td>
          <td>jane@example.com</td>
          <td>Marketing</td>
          <td>Marketing Manager</td>
        </tr>
        <tr>
          <td>Bob Johnson</td>
          <td>bob@example.com</td>
          <td>Sales</td>
          <td>Sales Representative</td>
        </tr>
        <tr>
          <td>Alice Brown</td>
          <td>alice@example.com</td>
          <td>HR</td>
          <td>HR Specialist</td>
        </tr>
        <tr>
          <td>Charlie Wilson</td>
          <td>charlie@example.com</td>
          <td>Finance</td>
          <td>Financial Analyst</td>
        </tr>
      </table>
      
      <h2>Lorem Ipsum Content</h2>
      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
      
      <blockquote>
        <p>This is a blockquote to demonstrate different text formatting options available in the editor with automatic pagination features.</p>
      </blockquote>
      
      <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
      
      <ul>
        <li>First bullet point demonstrating list formatting</li>
        <li>Second bullet point with more content</li>
        <li>Third bullet point to show list behavior across pages</li>
        <li>Fourth bullet point</li>
        <li>Fifth bullet point</li>
      </ul>
      
      <ol>
        <li>First numbered item</li>
        <li>Second numbered item</li>
        <li>Third numbered item with extended content to test wrapping</li>
        <li>Fourth numbered item</li>
        <li>Fifth numbered item</li>
      </ol>
      
      <h3>Additional Content Section</h3>
      <p>More content to fill the page and test pagination. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
      
      <p>Additional paragraphs to test how content flows across pages with proper headers and footers. The pagination extension automatically handles page breaks and maintains consistent formatting.</p>
      
      <p>This content should eventually span multiple pages, demonstrating the automatic pagination features with page numbers, headers, and footers. The extension preserves table headers when tables span across pages.</p>
      
      <h3>Code Examples</h3>
      <p>Here's some inline <code>code example</code> and a code block:</p>
      
      <pre><code>function example() {
  console.log("This is a code block example");
  return "pagination works with code too";
}</code></pre>
      
      <p>Final paragraph to ensure we have enough content to demonstrate multiple pages with headers, footers, and proper page numbering provided by the TipTap Pagination Plus extension.</p>
    `
    editor.chain().focus().setContent(sampleContent).run()
  }

  /**
   * Export and Print Functions
   * 
   * Provides document output capabilities:
   * - Browser print functionality with pagination preservation
   * - PDF export with proper formatting
   * - HTML export for web publishing or archival
   * 
   * All functions include error handling for robustness
   */
  
  // Print current document using browser's print functionality
  const handlePrint = () => {
    if (!editor) {
      alert('Editor not available')
      return
    }
    const html = editor.getHTML()
    printDocument(html)
  }

  // Export document as PDF with pagination preserved
  const handleExportPDF = () => {
    if (!editor) {
      alert('Editor not available')
      return
    }
    const html = editor.getHTML()
    exportToPDF(html, 'document.pdf')
  }

  // Export document as HTML file
  const handleExportHTML = () => {
    if (!editor) {
      alert('Editor not available')
      return
    }
    const html = editor.getHTML()
    exportToHTML(html, 'document.html')
  }

  if (!editor) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div>Loading editor...</div>
        <div style={{ fontSize: '12px', color: '#666', marginTop: '0.5rem' }}>
          If this persists, check the browser console for errors.
        </div>
      </div>
    )
  }

  const fontFamilies = [
    { name: 'Default', value: '' },
    { name: 'Arial', value: 'Arial, sans-serif' },
    { name: 'Helvetica', value: 'Helvetica, sans-serif' },
    { name: 'Times New Roman', value: 'Times New Roman, serif' },
    { name: 'Georgia', value: 'Georgia, serif' },
    { name: 'Courier New', value: 'Courier New, monospace' },
    { name: 'Verdana', value: 'Verdana, sans-serif' },
    { name: 'Comic Sans MS', value: 'Comic Sans MS, cursive' },
    { name: 'Impact', value: 'Impact, fantasy' },
  ]
  const fontSizes = ['8','10','12','14','16','18','20','24','28','32','36','48','72']

  return (
    <div className="editor-container">
      {/* Header/Footer Edit Mode Overlay */}
      {isHeaderFooterMode && (
        <div className="header-footer-overlay">
          <div className="header-footer-modal">
            <div className="modal-header">
              <h3>Header & Footer Settings</h3>
              <button 
                onClick={toggleHeaderFooterMode}
                className="close-btn"
                style={{background: '#dc2626', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px'}}>
                ✕
              </button>
            </div>
            
            <div className="header-footer-content">
              <div style={{marginBottom: '20px', padding: '15px', backgroundColor: '#f0f9ff', border: '1px solid #bfdbfe', borderRadius: '6px'}}>
                <h4 style={{margin: '0 0 8px 0', color: '#1e40af', fontSize: '14px'}}>💡 Tips:</h4>
                <ul style={{margin: 0, paddingLeft: '20px', fontSize: '12px', color: '#374151'}}>
                  <li>Use <code>{`{page}`}</code> to display page numbers</li>
                  <li>Headers appear at the top of every page</li>
                  <li>Footers appear at the bottom of every page</li>
                  <li>Changes apply to all pages in the document</li>
                </ul>
              </div>

              <div className="header-section">
                <label>📄 Header Text:</label>
                <div className="input-group">
                  <input
                    type="text"
                    value={headerText}
                    onChange={(e) => setHeaderText(e.target.value)}
                    placeholder="Enter header text (appears on every page)"
                    className="header-footer-input"
                  />
                </div>
              </div>

              <div className="footer-section">
                <label>📊 Footer Left (Page Numbers):</label>
                <div className="input-group">
                  <input
                    type="text"
                    value={footerLeftText}
                    onChange={(e) => setFooterLeftText(e.target.value)}
                    placeholder="e.g., Page {page} of {totalPages}"
                    className="header-footer-input"
                  />
                  <small>💡 Use {`{page}`} for current page number, {`{totalPages}`} for total pages</small>
                </div>
              </div>

              <div className="footer-section">
                <label>📝 Footer Right:</label>
                <div className="input-group">
                  <input
                    type="text"
                    value={footerRightText}
                    onChange={(e) => setFooterRightText(e.target.value)}
                    placeholder="Enter footer right text (company name, date, etc.)"
                    className="header-footer-input"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  onClick={saveHeaderFooterChanges}
                  style={{backgroundColor: '#16a34a', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', marginRight: '10px'}}>
                  Apply Changes
                </button>
                <button 
                  onClick={toggleHeaderFooterMode}
                  style={{backgroundColor: '#6b7280', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px'}}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="button-group">
        <select
          value={currentFontFamily}
          onChange={(e)=>handleFontFamilyChange(e.target.value)}
          className="font-family-dropdown"
        >
          {fontFamilies.map(f => <option value={f.value} key={f.name} style={{fontFamily:f.value}}>{f.name}</option>)}
        </select>
        <select
          value={currentFontSize}
          onChange={(e)=>handleFontSizeChange(e.target.value)}
          className="font-size-dropdown"
        >
          {fontSizes.map(s => <option key={s} value={s}>{s}px</option>)}
        </select>
        <button onClick={decreaseFontSize} className="font-size-btn" title="Decrease font size">A-</button>
        <button onClick={increaseFontSize} className="font-size-btn" title="Increase font size">A+</button>

        <button
          onClick={()=>runFormat(c=>c.toggleBold())}
          disabled={!can(e=>e.can().chain().focus().toggleBold().run())}
          className={editor?.isActive('bold') ? 'is-active' : ''}>
          <strong>B</strong>
        </button>
        <button
          onClick={()=>runFormat(c=>c.toggleItalic())}
          disabled={!can(e=>e.can().chain().focus().toggleItalic().run())}
          className={editor?.isActive('italic') ? 'is-active' : ''}>
          <em>I</em>
        </button>
        <button
          onClick={()=>runFormat(c=>c.toggleUnderline())}
          disabled={!can(e=>e.can().chain().focus().toggleUnderline().run())}
          className={editor?.isActive('underline') ? 'is-active' : ''}>
          <u>U</u>
        </button>
        <button
          onClick={()=>runFormat(c=>c.toggleStrike())}
          disabled={!can(e=>e.can().chain().focus().toggleStrike().run())}
          className={editor?.isActive('strike') ? 'is-active' : ''}>
          <s>S</s>
        </button>
        <button
          onClick={()=>runFormat(c=>c.toggleCode())}
          disabled={!can(e=>e.can().chain().focus().toggleCode().run())}
          className={editor?.isActive('code') ? 'is-active' : ''}>
          Code
        </button>

        <button onClick={()=>runFormat(c=>c.setParagraph())} className={editor?.isActive('paragraph') ? 'is-active' : ''}>Para</button>
        <button onClick={()=>runFormat(c=>c.toggleHeading({level:1}))} className={editor?.isActive('heading',{level:1})?'is-active':''}>H1</button>
        <button onClick={()=>runFormat(c=>c.toggleHeading({level:2}))} className={editor?.isActive('heading',{level:2})?'is-active':''}>H2</button>
        <button onClick={()=>runFormat(c=>c.toggleHeading({level:3}))} className={editor?.isActive('heading',{level:3})?'is-active':''}>H3</button>

        <button onClick={()=>runFormat(c=>c.toggleBulletList())} className={editor?.isActive('bulletList')?'is-active':''}>• List</button>
        <button onClick={()=>runFormat(c=>c.toggleOrderedList())} className={editor?.isActive('orderedList')?'is-active':''}>1. List</button>

        <button onClick={()=>runFormat(c=>c.toggleBlockquote())} className={editor?.isActive('blockquote')?'is-active':''}>Quote</button>
        <button onClick={()=>runFormat(c=>c.toggleCodeBlock())} className={editor?.isActive('codeBlock')?'is-active':''}>Code Block</button>
        <button onClick={()=>runFormat(c=>c.setHorizontalRule())}>Line</button>

  {/* Table button (StarterKit table if enabled) */}
  <button onClick={insertTable} className={editor?.isActive('table')?'is-active':''}>Table</button>
        
        {/* Table editing buttons - show when table is active */}
        {editor?.isActive('table') && (
          <>
            <button onClick={addColumnBefore} title="Add column before">←Col</button>
            <button onClick={addColumnAfter} title="Add column after">Col→</button>
            <button onClick={addRowBefore} title="Add row before">↑Row</button>
            <button onClick={addRowAfter} title="Add row after">Row↓</button>
            <button onClick={deleteTable} title="Delete table" style={{color: '#dc2626'}}>Del Table</button>
          </>
        )}

        <button
          onClick={()=>runFormat(c=>c.undo())}
          disabled={!can(e=>e.can().chain().focus().undo().run())}>
          Undo
        </button>
        <button
          onClick={()=>runFormat(c=>c.redo())}
          disabled={!can(e=>e.can().chain().focus().redo().run())}>
          Redo
        </button>

        <div style={{borderLeft: '1px solid #e2e8f0', height: '30px', margin: '0 8px'}}></div>
        
        <button 
          onClick={addPageBreak} 
          className="insert-button"
          title="Insert Page Break"
          style={{backgroundColor: '#2563eb', color: 'white', padding: '6px 12px', borderRadius: '4px', border: 'none', fontSize: '13px', fontWeight: '500'}}>
          📄 Page Break
        </button>
        <button 
          onClick={toggleHeaderFooterMode}
          className="header-footer-button"
          title={isHeaderFooterMode ? 'Exit Header & Footer editing' : 'Edit Headers & Footers'}
          style={{
            backgroundColor: isHeaderFooterMode ? '#dc2626' : '#7c3aed', 
            color: 'white', 
            padding: '6px 12px', 
            borderRadius: '4px', 
            border: 'none', 
            fontSize: '13px', 
            fontWeight: '500',
            marginLeft: '4px'
          }}>
          {isHeaderFooterMode ? '❌ Exit Header/Footer' : '📝 Header & Footer'}
        </button>

        <div style={{borderLeft: '1px solid #e2e8f0', height: '30px', margin: '0 8px'}}></div>
        
        {/* Export and Print Buttons */}
        <button 
          onClick={handlePrint}
          className="export-button"
          title="Print Document"
          style={{backgroundColor: '#059669', color: 'white', padding: '6px 12px', borderRadius: '4px', border: 'none', fontSize: '13px', fontWeight: '500'}}>
          🖨️ Print
        </button>
        <button 
          onClick={handleExportPDF}
          className="export-button"
          title="Export as PDF"
          style={{backgroundColor: '#dc2626', color: 'white', padding: '6px 12px', borderRadius: '4px', border: 'none', fontSize: '13px', fontWeight: '500', marginLeft: '4px'}}>
          📄 PDF
        </button>
        <button 
          onClick={handleExportHTML}
          className="export-button"
          title="Export as HTML"
          style={{backgroundColor: '#7c3aed', color: 'white', padding: '6px 12px', borderRadius: '4px', border: 'none', fontSize: '13px', fontWeight: '500', marginLeft: '4px'}}>
          📁 HTML
        </button>

        <div style={{borderLeft: '1px solid #e2e8f0', height: '30px', margin: '0 8px'}}></div>
        
        <button onClick={addSampleContent} style={{backgroundColor: '#4CAF50', color: 'white'}}>Add Sample Content</button>
        <button onClick={handleSubmit} className="save-button">Save</button>
      </div>

      <div className="editor-content">
        <EditorContent 
          editor={editor} 
          className="w-full border mb-5 mt-2"
          id="editor"
        />
      </div>
    </div>
  )
}