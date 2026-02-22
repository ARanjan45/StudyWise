export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">

      {/* HERO SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 px-10 py-20 items-center">

        {/* LEFT */}
        <div>
          <h2 className="text-5xl font-bold leading-tight text-gray-900">
            Study <span className="text-indigo-600">Smarter</span>,  
            <br /> Not Harder.
          </h2>

          <p className="mt-6 text-lg text-gray-600 max-w-xl">
            AI-powered study plans that adapt to your syllabus,
            time availability, and exam deadlines.
          </p>

          <div className="mt-8 flex gap-4">
            <button className="rounded-full bg-indigo-600 px-8 py-3 text-white font-medium hover:bg-indigo-700 transition">
              Create Free Study Plan
            </button>

            <button className="rounded-full border border-gray-300 px-8 py-3 text-gray-700 hover:bg-gray-100 transition">
              See How It Works
            </button>
          </div>
        </div>

        {/* RIGHT CARD */}
        <div className="relative">
          <div className="rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 p-1 shadow-xl">
            <div className="rounded-3xl bg-white p-8">
              <h3 className="font-semibold text-gray-800">
                📅 Your Weekly Plan
              </h3>

              <div className="mt-4 space-y-3">
                <div className="h-3 w-full rounded bg-indigo-100" />
                <div className="h-3 w-5/6 rounded bg-indigo-100" />
                <div className="h-3 w-4/6 rounded bg-indigo-100" />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* FEATURES */}
      <div className="flex flex-wrap justify-center gap-10 bg-gray-50 py-12">
        <Feature text="📚 Personalized Plans" />
        <Feature text="🤖 AI Topic Extraction" />
        <Feature text="🎯 Exam Focused" />
        <Feature text="📊 Progress Tracking" />
      </div>

      {/* CTA */}
      <div className="py-20 text-center">
        <h3 className="text-4xl font-bold text-gray-900">
          Start studying the smart way.
        </h3>

        <p className="mt-4 text-gray-600">
          Join students who study less and score more.
        </p>

        <button className="mt-8 rounded-full bg-indigo-600 px-10 py-4 text-white font-medium hover:bg-indigo-700 transition">
          Get Started Free
        </button>
      </div>

    </div>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <div className="text-gray-700 font-medium text-lg">
      {text}
    </div>
  );
}
