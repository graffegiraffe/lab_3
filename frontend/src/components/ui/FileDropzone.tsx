import { useCallback, useRef, useState } from 'react'

interface FileDropzoneProps {
  onFile: (file: File) => void
  disabled?: boolean
}

export default function FileDropzone({ onFile, disabled = false }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validate = useCallback((file: File): string | null => {
    if (!file.name.toLowerCase().endsWith('.txt')) {
      return 'Only plain-text (.txt) files are accepted.'
    }
    if (file.size > 50 * 1024 * 1024) {
      return 'File is too large (max 50 MB).'
    }
    return null
  }, [])

  const handleFile = useCallback((file: File) => {
    const err = validate(file)
    if (err) { setError(err); return }
    setError(null)
    onFile(file)
  }, [onFile, validate])

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) setIsDragging(true)
  }

  const onDragLeave = () => setIsDragging(false)

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  return (
    <div>
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center gap-3 p-10 rounded-xl border-2 border-dashed
          cursor-pointer transition-all duration-150 select-none
          ${disabled
            ? 'opacity-50 cursor-not-allowed border-gray-200 bg-gray-50'
            : isDragging
              ? 'border-brand-500 bg-brand-50 shadow-amber-lg'
              : 'border-brand-300 bg-brand-50/50 hover:border-brand-500 hover:bg-brand-50'
          }
        `}
      >
        <div className={`w-14 h-14 rounded-full flex items-center justify-center
          ${isDragging ? 'bg-brand-200' : 'bg-brand-100'} transition-colors`}
        >
          <svg className="w-7 h-7 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <div className="text-center">
          <p className="font-semibold text-gray-800">
            {isDragging ? 'Drop your file here' : 'Drag & drop a .txt file'}
          </p>
          <p className="text-sm text-gray-500 mt-0.5">or click to browse</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-amber">.txt only</span>
          <span className="badge badge-gray">max 50 MB</span>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".txt,text/plain"
          className="sr-only"
          onChange={onInputChange}
          disabled={disabled}
        />
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600 flex items-center gap-1.5">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}
