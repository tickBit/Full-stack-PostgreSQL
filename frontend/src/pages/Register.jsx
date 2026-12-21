import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { FiArrowUpRight, FiCamera, FiLock, FiMail, FiUser } from 'react-icons/fi';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../AuthContext';

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await axios.post('http://localhost:5000/register', { username, password, email }, { withCredentials: true });
      login(username, response.data.token);
      navigate('/');
    } catch (error) {
      toast.error(error.response?.status === 409 ? 'That username is already taken.' : 'Could not create your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-76px)] max-w-7xl items-center px-5 py-10 sm:px-8 lg:px-12">
      <section className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white shadow-soft md:grid-cols-[.95fr_1.05fr]">
        <div className="relative hidden min-h-[590px] overflow-hidden bg-[#262b23] p-10 text-white md:flex md:flex-col md:justify-between lg:p-12">
          <div className="absolute -right-20 -top-16 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-1 h-52 w-52 rounded-full border border-white/10" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#d87550]/20 blur-3xl" />
          <div className="relative flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#e8a083]/15 text-[#e8a083]"><FiCamera size={20} /></span><span className="text-sm font-bold tracking-wide text-stone-200">A home for your moments</span></div>
          <div className="relative max-w-sm">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[.2em] text-[#e8a083]">Start collecting</p>
            <h1 className="text-4xl font-semibold leading-[1.12] tracking-[-.055em] lg:text-5xl">Make room for what matters.</h1>
            <p className="mt-5 text-sm leading-6 text-stone-300">Create your personal gallery, one small moment at a time.</p>
          </div>
          <div className="relative flex items-center gap-2 text-xs text-stone-400"><span className="h-px w-8 bg-[#e8a083]" /> Your own little corner of the internet</div>
        </div>

        <div className="flex items-center px-7 py-10 sm:px-12 lg:px-14">
          <div className="mx-auto w-full max-w-sm">
            <span className="mb-7 grid h-12 w-12 place-items-center rounded-2xl bg-[#f7e9e1] text-[#d57551] md:hidden"><FiCamera size={21} /></span>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[.18em] text-[#d57551]">A fresh start</p>
            <h2 className="text-3xl font-bold tracking-[-.055em]">Create account</h2>
            <p className="mt-2 text-sm text-stone-500">Your gallery is just a few details away.</p>

            <form onSubmit={handleRegister} className="mt-7 space-y-4">
              <div>
                <label htmlFor="username" className="mb-2 block text-xs font-semibold text-stone-700">Username</label>
                <div className="relative"><FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={17} /><input type="text" id="username" name="username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required className="h-12 w-full rounded-xl border border-stone-200 bg-[#fafaf8] pl-11 pr-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-[#d78a6d] focus:bg-white focus:ring-4 focus:ring-[#d78a6d]/10" placeholder="Choose a username" /></div>
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-xs font-semibold text-stone-700">Email address</label>
                <div className="relative"><FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={17} /><input type="email" id="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="h-12 w-full rounded-xl border border-stone-200 bg-[#fafaf8] pl-11 pr-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-[#d78a6d] focus:bg-white focus:ring-4 focus:ring-[#d78a6d]/10" placeholder="you@example.com" /></div>
              </div>
              <div>
                <label htmlFor="password" className="mb-2 block text-xs font-semibold text-stone-700">Password</label>
                <div className="relative"><FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={17} /><input type="password" id="password" name="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required className="h-12 w-full rounded-xl border border-stone-200 bg-[#fafaf8] pl-11 pr-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-[#d78a6d] focus:bg-white focus:ring-4 focus:ring-[#d78a6d]/10" placeholder="Create a password" /></div>
              </div>
              <button type="submit" disabled={isSubmitting} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#db704a] text-sm font-bold text-white transition hover:bg-[#c85f3a] disabled:cursor-wait disabled:opacity-70">{isSubmitting ? 'Creating account…' : <>Create account <FiArrowUpRight size={17} /></>}</button>
            </form>

            <p className="mt-6 text-center text-sm text-stone-500">Already have an account? <Link to="/login" className="font-bold text-[#c96543] hover:text-[#a94d30]">Sign in</Link></p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Register;
