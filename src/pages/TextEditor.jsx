// TextEditor page component - Main editing interface for the TipTap rich text editor
// This page serves as the primary workspace where users create and edit documents
import { useOutletContext } from "react-router-dom"
import Tiptap from "../components/TipTap"
import ErrorBoundary from "../components/ErrorBoundary"
import "../assets/editorStyles.css"

/**
 * TextEditor page component - The core editing experience of the application
 * 
 * Features:
 * - Integrates the TipTap rich text editor with pagination support
 * - Handles document state management through outlet context
 * - Provides error boundary protection for robust user experience
 * - Supports features like headers, footers, page breaks, and auto-pagination
 * 
 * Context Usage:
 * - Receives HTML content and setter function from parent route
 * - Enables document persistence and state sharing across components
 */
export default function TextEditor() {
    const context = useOutletContext()
    console.log('TextEditor context:', context)
    
    // Defensive destructuring with defaults to prevent runtime errors
    // html: Current document content in HTML format
    // setData: Function to update document state in parent component
    const html = context?.html || null
    const setData = context?.setData || (() => {})
    
    return (
        <div className="text-editor-container">
            {/* ErrorBoundary catches JavaScript errors and provides recovery mechanism */}
            <ErrorBoundary onReset={() => window.location.reload()}>
                {/* TipTap editor component with document state management */}
                <Tiptap onSubmit={setData} initialContent={html} />
            </ErrorBoundary>
        </div>
    )
}
