import { useState } from 'react';

export default function CategoryImageInput({
  name,
  value = '',
  required,
  disabled,
  onChange,
  onBusyChange,
}) {
  const [image, setImage] = useState(value);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 8 * 1024 * 1024
    ) {
      setError('Choose a JPEG, PNG or WebP image smaller than 8 MB.');
      event.target.value = '';
      return;
    }
    setLoading(true);
    onBusyChange?.(true);
    const url = URL.createObjectURL(file);
    try {
      const source = new Image();
      source.src = url;
      await source.decode();
      const scale = Math.min(1, 480 / Math.max(source.width, source.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(source.width * scale));
      canvas.height = Math.max(1, Math.round(source.height * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      let result;
      for (const quality of [0.85, 0.7, 0.5, 0.3]) {
        result = canvas.toDataURL('image/jpeg', quality);
        if (result.length <= 80000) break;
      }
      if (result.length > 80000)
        throw new Error('Choose a smaller or simpler image.');
      setImage(result);
      onChange?.(result);
    } catch (error) {
      setError(error.message || 'Unable to read this image.');
    } finally {
      URL.revokeObjectURL(url);
      setLoading(false);
      onBusyChange?.(false);
      event.target.value = '';
    }
  }
  return (
    <span className="grid gap-2">
      <input type="hidden" name={name} value={image} />
      {image && (
        <img
          src={image}
          alt="Category preview"
          className="h-24 w-24 rounded-lg border object-contain"
        />
      )}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        required={required && !image}
        disabled={disabled || loading}
        onChange={upload}
        className="rounded-lg border border-[#e8dec8] p-3"
      />
      <span className="text-xs text-slate-500">
        {loading
          ? 'Preparing image…'
          : 'JPEG, PNG or WebP. Images are resized before saving.'}
      </span>
      {error && (
        <span role="alert" className="text-sm text-red-700">
          {error}
        </span>
      )}
    </span>
  );
}
