// Sidebar component - Navigation and feature access panel for the TipTap application
// Provides organized access to different tools, features, and document history
import { useState } from "react";
import ContentBox from "./ContentBox"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFile, faFileWord, faPenToSquare, faBookmark } from '@fortawesome/free-regular-svg-icons'
import { faLanguage, faGlobe, faClockRotateLeft, faAngleUp, faEllipsisVertical, faBars, faXmark } from '@fortawesome/free-solid-svg-icons'

/**
 * Sidebar component - Main navigation interface for the application
 * 
 * Features:
 * - Collapsible design to maximize workspace when needed
 * - Organized feature categories (Features, Tools) for easy access
 * - Brand identity with Vettam.AI logo
 * - Chat history section for document session management
 * - Responsive toggle functionality
 * 
 * Navigation Categories:
 * - Features: Core AI-powered capabilities (Workspace, Research, Translate, Write)
 * - Tools: Direct editor access and bookmark management
 * - History: Session and document history tracking
 */
export default function Sidebar() {
    // Controls sidebar visibility - starts open for immediate feature access
    const [isOpen, setIsOpen] = useState(true);

    // Toggles sidebar open/closed state for workspace optimization
    function toggleSidebar() {
        setIsOpen(!isOpen);
    }

    return (
        <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
            <div className="sidebar-content">
                {/* Header with brand logo and collapse toggle */}
                <p className="logo">
                    <span>Vettam.AI</span>
                    <button onClick={toggleSidebar} style={{ cursor: "pointer", background: "none", border: "none", color: "white" }}>
                        <FontAwesomeIcon icon={faBars} />
                    </button>
                </p>
                
                {/* Main content shown when sidebar is expanded */}
                {isOpen && (
                    <>
                        {/* New chat/document creation */}
                        <button className="new-chat">New Chat</button>
                        
                        {/* Features section - AI-powered document capabilities */}
                        <ContentBox heading={"Features"} contentArr={[
                            {icon:<FontAwesomeIcon icon={faFile} />, text: "Workspace", to: ""},
                            {icon:<FontAwesomeIcon icon={faGlobe} />, text: "Research", to: ""},
                            {icon:<FontAwesomeIcon icon={faLanguage} />, text: "Translate", to: ""},
                            {icon:<FontAwesomeIcon icon={faFileWord} />, text: "Write", to: ""}
                        ]}/>
                        
                        {/* Tools section - Direct access to core editor functionality */}
                        <ContentBox heading={"Tools"} contentArr={[
                            {icon:<FontAwesomeIcon icon={faPenToSquare} />, text: "Editor", to: "/"},
                            {icon:<FontAwesomeIcon icon={faBookmark} />, text: "Bookmarks", to: ""}
                        ]}/>
                        
                        {/* Chat/Document history section */}
                        <button className="history"><span><FontAwesomeIcon icon={faClockRotateLeft} /></span>Chat History</button>
                        <div className="chat-history">
                            <p>
                                <span className="history-title">Today</span>
                                <span className="icon-container"><FontAwesomeIcon icon={faAngleUp} /></span>
                            </p>
                            {/* Sample history entries - would be dynamically populated in production */}
                            <p>
                                <span className="history-title">Lorem ipsum dolor sit amet consectetur.</span>
                                <span className="icon-container"><FontAwesomeIcon icon={faEllipsisVertical} /></span>
                            </p>
                            <p>
                                <span className="history-title">Lorem ipsum dolor sit amet consectetur.</span>
                                <span className="icon-container"><FontAwesomeIcon icon={faEllipsisVertical} /></span>
                            </p>
                            <p>
                                <span className="history-title">Lorem ipsum dolor sit amet consectetur.</span>
                                <span className="icon-container"><FontAwesomeIcon icon={faEllipsisVertical} /></span>
                            </p>
                            <p>
                                <span className="history-title">Lorem ipsum dolor sit amet consectetur.</span>
                                <span className="icon-container"><FontAwesomeIcon icon={faEllipsisVertical} /></span>
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}