import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/home/home'
import Profile from './pages/profile/profile'
import ShareInspiration from './pages/upload/shareInspiration'
import Login from './pages/auth/login'
import Register from './pages/auth/register'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/:userId" element={<Profile />} />
        <Route path="/upload" element={<ShareInspiration />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App