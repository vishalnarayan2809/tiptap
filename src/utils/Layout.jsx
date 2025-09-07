// Layout utility component - Provides the main UI structure with sidebar and content area
// This component establishes the fundamental layout pattern used throughout the application
import Sidebar from "../components/Sidebar/Sidebar"
import { Outlet } from "react-router-dom"

/**
 * Layout component that creates the main application shell
 * Features:
 * - Fixed sidebar for navigation and tools
 * - Flexible main content area that adapts to different pages
 * - Full viewport height with proper overflow handling
 * - Uses React Router's Outlet for rendering child route components
 */
export default function Layout(){
    return (
        <div style={{ display: 'flex', width: '100%', height: '100vh', overflow: 'hidden' }}>
            {/* Sidebar contains navigation, tools, and application controls */}
            <Sidebar/>
            {/* Main content area - renders different pages via React Router Outlet */}
            <main style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <Outlet/>
            </main>
        </div>
    )
}