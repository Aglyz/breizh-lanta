import { AuthProvider } from './context/AuthContext.jsx'
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute.jsx'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'

import Home from "./pages/Home/Home.jsx";
import Signup from "./pages/Signup/Signup.jsx";
import Login from "./pages/Login/Login.jsx";
import Admin from "./pages/Admin/Admin.jsx";

import './App.css'

function App() {
  return (
    <Router><AuthProvider>
      <Nav />
      <Routes>
        <Route exact path="/" element={<Home />} />
        <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/admin/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/admin/register" element={<GuestRoute><Signup /></GuestRoute>} />
        <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
      </Routes>
      <Footer />
    </AuthProvider></Router>
  )
}

export default App