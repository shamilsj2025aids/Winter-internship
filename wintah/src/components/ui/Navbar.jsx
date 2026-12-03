import { NavLink } from 'react-router-dom'

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Service', to: '/service' },
  { label: 'Products', to: '/products' },
  { label: 'Contact', to: '/contact' },
  { label: 'Register', to: '/register' },
  { label: 'AI Chat', to: '/ai' },
]

export default function Navbar() {
  return (
    <header className="student-navbar">
      <NavLink className="student-navbar-brand" to="/">Workspace</NavLink>
      <nav className="student-navbar-links" aria-label="Main navigation">
        {links.map(({ label, to }) => (
          <NavLink
            className={({ isActive }) => (isActive ? 'active' : '')}
            end={to === '/'}
            key={to}
            to={to}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
