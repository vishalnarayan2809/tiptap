// Root App component - Sets up routing and navigation for the TipTap editor
// This is the main application component that defines the overall structure and routing
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './utils/Layout'
import TextEditor from './pages/TextEditor'

/**
 * Main App component that establishes the application's routing structure
 * Uses React Router for client-side navigation and Layout component for consistent UI structure
 * Currently routes directly to the TextEditor for the rich text editing functionality
 */
function App() {
  return (
    <>
    <BrowserRouter>
    <Routes>
      {/* Layout wrapper provides sidebar and main content area structure */}
      <Route element={<Layout/>}>
        {/* Default route loads the text editor - core functionality of the application */}
        <Route index element={<TextEditor/>}/>
      </Route>
    </Routes>
    </BrowserRouter>
    </>
  )
}



export default App
