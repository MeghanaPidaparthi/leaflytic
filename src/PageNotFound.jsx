export default function Example() {
    return (
      <>
        {/* This example requires updating your template:
          <html class="h-full">
          <body class="h-full">
        */}
        <main className="grid min-h-full place-items-center bg-[#f7f7f7] px-6 py-24 sm:py-32 lg:px-8">
          <div className="text-center">
            <p className="text-base font-semibold text-[#013220]">404</p>
            <h1 className="mt-4 text-[#343434] text-5xl font-semibold tracking-tight sm:text-7xl">
              Page not found
            </h1>
            <p className="mt-6 text-[#4b4b4b] text-lg font-medium sm:text-xl">
              Sorry, we couldn’t find the page you’re looking for.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <a
                href="/"
                className="rounded-md bg-[#013220] px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#013220ea] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8261D0]"
              >
                Go back home
              </a>
              
            </div>
          </div>
        </main>
      </>
    );
  }
  