import logo from '../assets/logo.svg'

export default function Footer() {
  return (
    <footer className="bg-white py-6 text-black">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-6 text-center text-sm sm:flex-row sm:text-left">
        <img src={logo} alt="" className="h-8" />
        <p className="max-w-xl text-gray-700">
          Not a substitute for expert diagnosis. Trained on{' '}
          <a className="link" href="https://github.com/spMohanty/PlantVillage-Dataset">PlantVillage</a> (CC BY-SA 3.0) and{' '}
          <a className="link" href="https://github.com/pratikkayal/PlantDoc-Dataset">PlantDoc</a> (CC BY 4.0). Sample photos are from PlantVillage.
        </p>
        <p>© {new Date().getFullYear()} Leaflytic</p>
      </div>
    </footer>
  )
}
