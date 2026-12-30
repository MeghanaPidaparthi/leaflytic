import { Link, NavLink } from 'react-router-dom'
import logo from '../assets/logo.svg'

export default function Navbar() {
  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="shrink-0"><img src={logo} alt="Leaflytic home" className="h-7 sm:h-10" /></Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <NavLink to="/method" className={({ isActive }) =>
            `font-heading transition hover:text-green-700 sm:text-lg ${isActive ? 'text-green-700 underline underline-offset-4' : 'text-black'}`}>
            Method
          </NavLink>
          <Link to="/check" className="btn whitespace-nowrap !px-4 !py-2">Check a leaf</Link>
        </div>
      </div>
    </nav>
  )
}
