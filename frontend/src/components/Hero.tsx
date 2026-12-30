import { Link } from 'react-router-dom'
import backgroundImage from '../assets/background.png'

export default function Hero() {
  return (
    <div className="relative flex min-h-[78vh] items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${backgroundImage})` }}>
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative z-10 px-6 py-16 text-center">
        <h1 className="mb-4 text-5xl font-bold text-white md:text-6xl">Caring for Plants, Made Intelligent.</h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-200 md:text-xl">
          Upload a leaf photo to get the likely disease and what to do about it. If the model isn’t sure, it tells you.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/check" className="rounded-md bg-white px-6 py-2.5 text-lg font-medium text-black transition hover:bg-gray-200">
            Check a leaf
          </Link>
          <Link to="/method" className="rounded-md border border-white px-6 py-2.5 text-lg font-medium text-white transition hover:bg-white hover:text-black">
            See how accurate it is
          </Link>
        </div>
      </div>
    </div>
  )
}
