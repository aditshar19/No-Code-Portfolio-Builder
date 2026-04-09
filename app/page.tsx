import Link from 'next/link';

export default function LandingPage() {
  return (
    <div
      className="relative h-screen overflow-hidden px-4 text-center"
      style={{
        backgroundImage: "url('/home-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-[1px]" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center">
        <h1 className="mb-4 max-w-4xl text-5xl font-black tracking-tight text-white md:text-6xl">
          Build your portfolio <span className="text-indigo-300">without code.</span>
        </h1>
        <p className="mb-8 max-w-2xl text-lg text-slate-200">
          A modern builder for students and freelancers to create polished personal websites in minutes.
        </p>
        <Link href="/editor" className="rounded-full bg-indigo-600 px-8 py-4 text-lg font-bold text-white shadow-xl shadow-indigo-900/40 transition-all hover:bg-indigo-500 active:scale-95">
          Start Building for Free
        </Link>
      </div>
    </div>
  );
}