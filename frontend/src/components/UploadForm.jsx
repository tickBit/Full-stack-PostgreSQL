import { useRef, useState } from 'react';
import { FiImage, FiPlus, FiUploadCloud, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import api from '../api';
import { uploadPic } from '../features/pics/picSlice';

function UploadForm() {
  const dispatch = useDispatch();
  const fileInput = useRef(null);
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  const fileChange = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (selected.type !== 'image/jpeg') {
      toast.error('Please choose a JPEG image');
      event.target.value = '';
      return;
    }
    if (selected.size > 200 * 1024) {
      toast.error('Images must be 200 KB or smaller');
      event.target.value = '';
      return;
    }
    setFile(selected);
    
    // Create a preview URL for the selected image
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(selected);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!file || !description.trim()) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('description', description.trim());
    setIsUploading(true);
    try {
      const response = await api.post('/upload', formData);
      if (response.data.success) {
        dispatch(uploadPic(response.data));
        setFile(null);
        setDescription('');
        if (fileInput.current) fileInput.current.value = '';
        toast.success('Added to your gallery');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="rounded-[1.5rem] border border-stone-200/80 bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#f7e9e1] text-[#d57551]"><FiPlus size={20} /></span>
        <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#d57551]">Add to the archive</p><h2 className="mt-0.5 text-lg font-bold tracking-[-.04em]">New memory</h2></div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <input ref={fileInput} type="file" accept="image/jpeg,.jpg,.jpeg" onChange={fileChange} className="sr-only" id="gallery-file" />
        <label htmlFor="gallery-file" className={`group flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-5 text-center transition ${file ? 'border-[#d78a6d] bg-[#fdf6f2]' : 'border-stone-300 bg-[#fafaf8] hover:border-[#d78a6d] hover:bg-[#fdf8f5]'}`}>
          {file && imagePreview === null ? <><FiImage className="mb-2 text-[#d57551]" size={22} /><span className="max-w-full truncate text-sm font-semibold text-stone-700">{file.name}</span><span className="mt-1 text-[11px] text-stone-400">{(file.size / 1024).toFixed(0)} KB · Click to change</span></> : <><FiUploadCloud className="mb-2 text-stone-400 transition group-hover:-translate-y-0.5 group-hover:text-[#d57551]" size={23} /><span className="text-sm font-semibold text-stone-700">Choose a photo</span><span className="mt-1 text-[11px] text-stone-400">JPEG · up to 200 KB</span></>}
        </label>
        {file && imagePreview && (
          <div className="relative mt-2 h-32 w-full overflow-hidden rounded-xl border border-stone-200 bg-[#fafaf8]">
            <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
          </div>
        )}
        <div>
          <label htmlFor="picDescription" className="mb-1.5 block text-xs font-semibold text-stone-600">A note for this moment</label>
          <textarea id="picDescription" rows="3" maxLength={180} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What should you remember?" required className="w-full resize-none rounded-xl border border-stone-200 bg-[#fafaf8] px-3.5 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#d78a6d] focus:bg-white focus:ring-4 focus:ring-[#d78a6d]/10" />
          <p className="mt-1 text-right text-[10px] text-stone-400">{description.length}/180</p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => { setFile(null); setDescription(''); setImagePreview(null); if (fileInput.current) fileInput.current.value = ''; }} disabled={!file && !description} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-stone-500 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"><FiX size={14} /> Clear</button>
          <button type="submit" disabled={!file || !description.trim() || isUploading} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#db704a] px-4 text-sm font-bold text-white transition hover:bg-[#c85f3a] disabled:cursor-not-allowed disabled:bg-stone-300">
            {isUploading ? 'Saving…' : <><FiPlus size={16} /> Save memory</>}
          </button>
        </div>
      </form>
    </section>
  );
}

export default UploadForm;
