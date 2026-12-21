import { FiArrowUpRight, FiCamera } from 'react-icons/fi';
import { Link } from 'react-router';

function PleaseLogin() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-76px)] max-w-7xl items-center justify-center px-5 py-12 sm:px-8">
      <section className="relative w-full max-w-3xl overflow-hidden rounded-[2rem] bg-[#262b23] px-7 py-12 text-center text-white shadow-soft sm:px-12 sm:py-16">
        <div className="absolute -right-20 -top-32 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#d87550]/20 blur-3xl" />
        <span className="relative mx-auto mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-[#e8a083]/15 text-[#e8a083]"><FiCamera size={24} /></span>
        <p className="relative mb-3 text-[11px] font-bold uppercase tracking-[.2em] text-[#e8a083]">Your moments are waiting</p>
        <h1 className="relative text-3xl font-semibold tracking-[-.05em] sm:text-5xl">A gallery of your own.</h1>
        <p className="relative mx-auto mt-4 max-w-md text-sm leading-6 text-stone-300">Sign in to revisit your collection, or create an account to start keeping the moments you love.</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-[#e27b55] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#ef906d]">Create account <FiArrowUpRight size={17} /></Link>
          <Link to="/login" className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">Sign in</Link>
        </div>
      </section>
    </main>
  );
}

export default PleaseLogin;
