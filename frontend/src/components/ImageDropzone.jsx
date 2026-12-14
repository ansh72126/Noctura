import { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';

export default function ImageDropzone({
  preview,
  onFileSelect,
  onClear,
  label,
  hint = 'Drag & drop or click to select',
  height = '340px',
  minHeight,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    onFileSelect(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div style={{ width: '100%', height: height === '100%' ? '100%' : 'auto', display: 'flex', flexDirection: 'column' }}>
      {label && (
        <label style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '10px' }}>
          {label}
        </label>
      )}

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        style={{
          border: preview
            ? '1px solid var(--card-border)'
            : dragging
              ? '2px dashed var(--accent)'
              : '2px dashed var(--card-border)',
          borderRadius: '12px',
          background: preview
            ? '#000'
            : dragging
              ? 'rgba(0, 149, 246, 0.08)'
              : 'rgba(255,255,255,0.02)',
          height,
          minHeight: minHeight || height,
          flex: height === '100%' ? 1 : undefined,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          overflow: 'hidden',
          position: 'relative',
          transition: 'all 0.2s ease',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {preview ? (
          <>
            <img
              src={preview}
              alt="Preview"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
            <div
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                display: 'flex',
                gap: '8px',
              }}
            >
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
                style={{
                  background: 'rgba(18, 18, 18, 0.88)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '8px',
                  color: 'white',
                  padding: '6px 10px',
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: 'inherit',
                }}
              >
                <Camera size={14} />
                <span>Replace</span>
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onClear(); }}
                style={{
                  background: 'rgba(18, 18, 18, 0.88)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '8px',
                  color: 'var(--error-text)',
                  padding: '6px 10px',
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: 'inherit',
                }}
              >
                <Trash2 size={14} />
                <span>Remove</span>
              </button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--card-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-main)',
              }}
            >
              <Camera size={26} />
            </div>
            <div>
              <p style={{ fontWeight: '600', color: 'var(--text-main)', marginBottom: '4px', fontSize: '0.95rem' }}>{hint}</p>
              <p style={{ fontSize: '0.8rem' }}>PNG, JPG, GIF up to 5MB </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
