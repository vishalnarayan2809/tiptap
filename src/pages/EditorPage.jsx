import { useState } from "react"
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom"
import "../assets/editorStyles.css"


export default function EditorPage() {
    const [html, setHtml] = useState(null)
    const navigate = useNavigate()
    const location = useLocation()

    function setData(data) {
        setHtml(data)
    }

    // Redirect to text route if we're at the base editor path
    if (location.pathname === '/editor') {
        navigate('/editor/text', { replace: true })
    }

    return (
        <div className="editorpage" style={{ height: '100%', width: '100%', overflow: 'hidden', padding: '1rem', boxSizing: 'border-box' }}>
            <nav className="editor-nav">
                <ul>
                    <li>
                        <NavLink 
                            to="/editor/text" 
                            className={({isActive}) => isActive ? 'active' : ''}
                        >
                            Text
                        </NavLink>
                    </li>
                    <li>
                        <NavLink 
                            to="/editor/page" 
                            className={({isActive}) => isActive ? 'active' : ''}
                        >
                            Page
                        </NavLink>
                    </li>
                    <li>
                        <button onClick={() => window.print()}>Export</button>
                    </li>
                </ul>
            </nav>
            
            <div style={{ height: 'calc(100% - 60px)', width: '100%', overflow: 'hidden' }}>
                <Outlet context={{ html, setData }} />
            </div>
        </div>
    )
}