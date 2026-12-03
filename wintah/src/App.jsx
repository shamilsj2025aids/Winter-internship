import { Route, Routes } from 'react-router-dom'
import Register from '../hooks/Register.jsx'
import { Users } from '../hooks/Users.jsx'
import About from '../pages/About.jsx'
import AIChat from '../pages/AIChat.jsx'
import Contact from '../pages/Contact.jsx'
import Home from '../pages/Home.jsx'
import ProductDetails from '../pages/ProductDetails.jsx'
import Produts from '../pages/Produts.jsx'
import Service from '../pages/Service.jsx'
import Navbar from './components/ui/Navbar.jsx'
import './App.css'

function RegisterPage() {
  return (
    <>
      <Register />
      <Users />
    </>
  )
}

function NotFound() {
  return (
    <section className="content-page">
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
    </section>
  )
}

function App() {
  return (
    <div className="simple-app">
      <Navbar />
      <main className="simple-content">
        <Routes>
          <Route path="/" Component={Home} />
          <Route path="/about" Component={About} />
          <Route path="/service" Component={Service} />
          <Route path="/contact" Component={Contact} />
          <Route path="/register" Component={RegisterPage} />
          <Route path="/products" Component={Produts} />
          <Route path="/products/:id" Component={ProductDetails} />
          <Route path="/productDetails/:id" Component={ProductDetails} />
          <Route path="/ai" Component={AIChat} />
          <Route path="*" Component={NotFound} />
        </Routes>
      </main>
    </div>
  )
}

export default App
