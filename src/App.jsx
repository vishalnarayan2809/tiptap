import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './utils/Layout'
import EditorPage from './pages/EditorPage'
import TextEditor from './pages/TextEditor'
import PagePreview from './pages/PagePreview'

function App() {
  return (
    <>
    <BrowserRouter>
    <Routes>
      <Route element={<Layout/>}>
        <Route index element={<TextEditor/>}/>
        <Route path='editor' element={<EditorPage/>}>
          <Route path='text' element={<TextEditor />} />
          <Route path='page' element={<PagePreview />} />
        </Route>
      </Route>
    </Routes>
    </BrowserRouter>
    </>
  )
}



export default App
