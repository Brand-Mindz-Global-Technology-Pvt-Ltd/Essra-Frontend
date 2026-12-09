import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, ImagePlus } from 'lucide-react';
async function imageData(file) {
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size > 8 * 1024 * 1024
  )
    throw new Error('Choose JPEG, PNG or WebP photos under 8 MB each.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.88, 0.75, 0.6, 0.45, 0.3]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.length <= 213350) return data;
    }
    throw new Error('This photo is too detailed. Choose a smaller image.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
export default function ProductGalleryInput({
  name,
  value = [],
  disabled,
  onBusyChange,
}) {
  const [images, setImages] = useState(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [url, setUrl] = useState('');
  async function upload(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (images.length + files.length > 6) {
      setError('Add up to six gallery photos.');
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    setError('');
    try {
      const added = [];
      for (const file of files) added.push(await imageData(file));
      setImages((current) => [...current, ...added]);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  function move(index, step) {
    setImages((current) => {
      const next = [...current];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });
  }
  return (
    <div className="space-y-3 rounded-lg border border-stone-200 p-3">
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      <p className="text-xs font-normal text-stone-500">
        Upload up to 6 photos. The first photo is the main details-page image.
        Reorder them with the arrows; the separate product image is used on
        cards.
      </p>
      <div className="grid grid-cols-3 gap-3">
        {images.map((image, index) => (
          <div key={`${index}:${image.slice(-24)}`} className="min-w-0">
            <img
              src={image}
              alt={`Gallery photo ${index + 1}`}
              className="aspect-square w-full rounded object-cover"
            />
            <div className="mt-1 flex justify-between">
              <button
                type="button"
                disabled={disabled || busy || index === 0}
                aria-label={`Move photo ${index + 1} earlier`}
                onClick={() => move(index, -1)}
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                disabled={disabled || busy}
                aria-label={`Remove photo ${index + 1}`}
                onClick={() =>
                  setImages((current) => current.filter((_, i) => i !== index))
                }
              >
                <X size={17} />
              </button>
              <button
                type="button"
                disabled={disabled || busy || index === images.length - 1}
                aria-label={`Move photo ${index + 1} later`}
                onClick={() => move(index, 1)}
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold">
        <ImagePlus size={16} />
        {busy ? 'Processing photos�' : 'Upload gallery photos'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={disabled || busy || images.length >= 6}
          onChange={upload}
          className="sr-only"
        />
      </label>
      <div className="flex gap-2">
        <input
          type="url"
          aria-label="Gallery image HTTPS URL"
          placeholder="Or paste an HTTPS image URL"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          disabled={disabled || busy || images.length >= 6}
          className="min-w-0 flex-1 rounded border p-2 text-xs"
        />
        <button
          type="button"
          disabled={disabled || busy || images.length >= 6}
          onClick={() => {
            try {
              const parsed = new URL(url);
              if (
                parsed.protocol !== 'https:' ||
                parsed.username ||
                parsed.password
              )
                throw new Error();
              setImages((current) => [...current, url]);
              setUrl('');
              setError('');
            } catch {
              setError('Enter a valid HTTPS image URL.');
            }
          }}
          className="rounded border px-3 text-xs"
        >
          Add
        </button>
      </div>
      {busy && (
        <p role="status" className="text-xs">
          Wait for photo processing before saving.
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
