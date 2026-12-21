import { FiCamera, FiLogOut, FiTrash2, FiUser } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import api from '../api';
import { useAuth } from '../AuthContext';

function Header() {
  const navigate = useNavigate();
  const { isLoggedIn, username, logout } = useAuth();

  const handleDelete = async () => {
    if (!window.confirm('Delete your account? This cannot be undone.')) return;
    try {
      await api.delete('/deleteme');
      logout();
      navigate('/');
      toast.success('Account deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Account could not be deleted. Remove your pictures first.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#f7f7f3]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link to="/" className="group flex items-center gap-3" aria-label="Frame home">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#232820] text-[#f4a27d] shadow-sm transition group-hover:-rotate-6">
              <FiCamera size={19} />
            </span>
            <span className="font-[Manrope] text-lg font-extrabold tracking-[-0.06em] text-[#252821]">frame<span className="text-[#df714c]">.</span></span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main navigation">
            {isLoggedIn ? (
              <>
                <span className="hidden items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-2 text-sm text-stone-600 sm:flex">
                  <FiUser className="text-[#db704a]" /> {username}
                </span>
                <button onClick={handleDelete} className="rounded-full p-2.5 text-stone-500 transition hover:bg-red-50 hover:text-red-600" title="Delete account" aria-label="Delete account">
                  <FiTrash2 size={17} />
                </button>
                <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-full bg-[#242820] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3c4237]">
                  <FiLogOut size={15} /><span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-full px-4 py-2.5 text-sm font-semibold text-stone-600 transition hover:text-[#242820]">Sign in</Link>
                <Link to="/register" className="rounded-full bg-[#242820] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3c4237]">Create account</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <ToastContainer position="bottom-right" theme="light" className="toast-container" />
    </>
  );
}

export default Header;
