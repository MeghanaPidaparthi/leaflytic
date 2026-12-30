export default function AboutUs() {
  return (
    <section className="bg-gray-200 px-8 py-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row">
        <h2 className="text-4xl md:w-1/3 md:text-5xl" style={{ fontFamily: 'Aboreto, serif' }}>ABOUT US</h2>
        <div className="space-y-4 text-lg leading-relaxed text-gray-700 md:w-2/3 md:text-xl">
          <p>
            <strong className="font-semibold">Leaflytic</strong> recognises 17 diseases across common crops such as tomato,
            potato, corn, apple and grape, and healthy leaves for most of them.
          </p>
          <p>
            Most leaf-disease models are trained and scored on tidy lab photos, then struggle with photos from a real garden.
            We measured that gap, trained on field photos to shrink it, and made the app hold back when it is unsure.
          </p>
        </div>
      </div>
    </section>
  )
}
