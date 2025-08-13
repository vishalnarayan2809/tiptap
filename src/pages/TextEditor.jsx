import { useOutletContext } from "react-router-dom"
import Tiptap from "../components/TipTap"
import ErrorBoundary from "../components/ErrorBoundary"
import "../assets/editorStyles.css"

export default function TextEditor() {
    const context = useOutletContext()
    console.log('TextEditor context:', context)
    
    // Defensive destructuring with defaults
    const html = context?.html || null
    const setData = context?.setData || (() => {})
    
    return (
        <div className="text-editor-container">
            <ErrorBoundary onReset={() => window.location.reload()}>
                <Tiptap onSubmit={setData} initialContent={html} />
            </ErrorBoundary>
        </div>
    )
}
