import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AboutUs from './components/AboutUs'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import CheckLeaf from './pages/CheckLeaf'
import Method from './pages/Method'
import PageNotFound from './pages/PageNotFound'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<><Hero /><AboutUs /></>} />
            <Route path="/check" element={<CheckLeaf />} />
            <Route path="/method" element={<Method />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
