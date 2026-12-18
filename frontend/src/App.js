import React from 'react'
import './index.css'
import Navbar from './Pre-login/Navbar'
//import Hero from './Pre-login/Hero'
import Landing from './Pre-login/Landing'
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import PageNotFound from './PageNotFound'
import Contact from './Pre-login/Contact';
import Footer from './Footer';
import LoginPage from './Pre-login/Login';
import SignUp from './Pre-login/Signup';
import Features from './Pre-login/Features';
const App = () => {
  return (
    <div>
      <Navbar/>
      <Router>
      <Routes>
        {/* Define your main routes */}
        <Route path="/" element={<Landing />} />
        
        {/* Catch-all route for 404 */}
        <Route path="*" element={<PageNotFound />} />
        <Route path="/contact" element={<Contact />} />
        
        {/**Pre-login routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/features" element={<Features />} />

      </Routes>
    </Router>
    <Footer/>
    </div>
  )
}

export default App
