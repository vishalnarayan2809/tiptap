import { useState } from "react";
import ContentBox from "./ContentBox"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFile, faFileWord, faPenToSquare, faBookmark } from '@fortawesome/free-regular-svg-icons'
import { faLanguage, faGlobe, faClockRotateLeft, faAngleUp, faEllipsisVertical, faBars, faXmark } from '@fortawesome/free-solid-svg-icons'

export default function Sidebar() {
    const [isOpen, setIsOpen] = useState(true);

    function toggleSidebar() {
        setIsOpen(!isOpen);
    }

    return (
        <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
            <div className="sidebar-content">
                <p className="logo">
                    <span>Vettam.AI</span>
                    <button onClick={toggleSidebar} style={{ cursor: "pointer", background: "none", border: "none", color: "white" }}>
                        <FontAwesomeIcon icon={faBars} />
                    </button>
                </p>
                
                {isOpen && (
                    <>
                        <button className="new-chat">New Chat</button>
                        <ContentBox heading={"Features"} contentArr={[
                            {icon:<FontAwesomeIcon icon={faFile} />, text: "Workspace", to: ""},
                            {icon:<FontAwesomeIcon icon={faGlobe} />, text: "Research", to: ""},
                            {icon:<FontAwesomeIcon icon={faLanguage} />, text: "Translate", to: ""},
                            {icon:<FontAwesomeIcon icon={faFileWord} />, text: "Write", to: ""}
                        ]}/>
                        <ContentBox heading={"Tools"} contentArr={[
                            {icon:<FontAwesomeIcon icon={faPenToSquare} />, text: "Editor", to: "editor"},
                            {icon:<FontAwesomeIcon icon={faBookmark} />, text: "Bookmarks", to: ""}
                        ]}/>
                        <button className="history"><span><FontAwesomeIcon icon={faClockRotateLeft} /></span>Chat History</button>
                        <div className="chat-history">
                            <p>
                                <span className="history-title">Today</span>
                                <span className="icon-container"><FontAwesomeIcon icon={faAngleUp} /></span>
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