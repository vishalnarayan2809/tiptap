import Sidebar from "../components/Sidebar/Sidebar"
import { Outlet } from "react-router-dom"

export default function Layout(){
    return (
        <div style={{ display: 'flex', width: '100%', height: '100vh', overflow: 'hidden' }}>
            <Sidebar/>
            <main style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <Outlet/>
            </main>
        </div>
    )
}