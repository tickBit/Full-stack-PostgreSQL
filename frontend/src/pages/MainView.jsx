import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useSelector, useDispatch } from 'react-redux';
import { FiArrowUpRight, FiGrid, FiImage, FiTrash2 } from 'react-icons/fi';
import api from '../api';
import { fetchPics, reset } from '../features/pics/picSlice';
import UploadForm from '../components/UploadForm';
import { useAuth } from '../AuthContext';
import Spinner from '../components/Spinner';

function MainView() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn, username, token } = useAuth();
  const { pics, isLoading } = useSelector((state) => state.pic);

  async function deletePic(id) {
    if (!isLoggedIn) return;
    try {
      const response = await api.delete(`/deletePic/${id}`);
      if (response.data.success) dispatch({ type: 'pic/deleteOne', payload: id });
    } catch (error) {
      console.error('Could not delete picture:', error);
    }
  }

  useEffect(() => {
    if (isLoggedIn) dispatch(fetchPics(token));
    else navigate('/');
    return () => dispatch(reset());
  }, [isLoggedIn, navigate, dispatch, token]);

  return (
    <main className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:px-12">
      <section className="relative overflow-hidden rounded-[2rem] bg-[#262b23] px-7 py-9 text-white shadow-soft sm:px-10 sm:py-12 lg:px-14">
        <div className="pointer-events-none absolute -right-12 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-3 -top-24 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-[#d87550]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.18em] text-[#e7a084]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e7a084]" /> Your personal archive
            </div>
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-.055em] sm:text-5xl lg:text-6xl">A place for the<br className="hidden sm:block" /> things worth keeping.</h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-stone-300 sm:text-base">Welcome back, <span className="font-semibold text-white">{username}</span>. Add a little moment to your collection.</p>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[.06] px-4 py-3.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8a083]/15 text-[#e8a083]"><FiImage size={19} /></span>
            <div><p className="text-xl font-bold leading-none">{pics.length}</p><p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-stone-400">{pics.length === 1 ? 'memory' : 'memories'}</p></div>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="order-2 min-w-0 lg:order-1">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-[.18em] text-[#d57551]">The collection</p>
              <h2 className="text-2xl font-bold tracking-[-.045em] text-[#252821] sm:text-3xl">Your gallery</h2>
            </div>
            <span className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-stone-500"><FiGrid /> {pics.length} items</span>
          </div>

          {isLoading ? <div className="relative min-h-64"><Spinner /></div> : pics.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {pics.map((picture, index) => (
                <article key={picture.id} className="group overflow-hidden rounded-[1.5rem] border border-stone-200/80 bg-white shadow-[0_8px_24px_-22px_rgba(30,35,29,.5)] transition duration-300 hover:-translate-y-1 hover:shadow-soft">
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                    <img src={`data:image/jpeg;base64,${picture.file_data}`} alt={picture.description || `Gallery image ${index + 1}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                    <button onClick={() => deletePic(picture.id)} className="absolute right-3 top-3 grid h-9 w-9 translate-y-1 place-items-center rounded-full bg-white/90 text-stone-600 opacity-0 shadow-sm backdrop-blur transition hover:bg-red-500 hover:text-white group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100" title="Delete image" aria-label="Delete image">
                      <FiTrash2 size={15} />
                    </button>
                    <span className="absolute bottom-3 left-3 rounded-full bg-[#20231f]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">Frame {String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3 px-4 py-4">
                    <p className="line-clamp-2 text-sm font-medium leading-5 text-stone-700">{picture.description}</p>
                    <FiArrowUpRight className="mt-0.5 shrink-0 text-stone-300 transition group-hover:text-[#d57551]" />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-stone-300 bg-white/60 px-6 py-12 text-center">
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#f2e7df] text-[#d57551]"><FiImage size={23} /></span>
              <h3 className="text-lg font-bold tracking-tight">Your gallery starts here</h3>
              <p className="mt-1 max-w-xs text-sm leading-6 text-stone-500">Upload your first photo and give this space a memory to hold.</p>
            </div>
          )}
        </div>

        <aside className="order-1 lg:sticky lg:top-24 lg:order-2">
          <UploadForm />
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#e8e5db] bg-[#f0efe8] p-4 text-xs leading-5 text-stone-500">
            <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-[#db704a]" />
            JPEG images up to 200 KB. Keep the little details that make a moment yours.
          </div>
        </aside>
      </section>
    </main>
  );
}

export default MainView;
