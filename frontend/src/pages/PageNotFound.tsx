import { Link } from 'react-router-dom'

export default function PageNotFound() {
  return (
    <div className="px-6 py-24 text-center sm:py-32">
      <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">Page not found</h1>
      <p className="mb-10 mt-6 text-lg text-gray-700">Sorry, we couldn’t find the page you’re looking for.</p>
      <Link to="/" className="btn">Go back home</Link>
    </div>
  )
}
