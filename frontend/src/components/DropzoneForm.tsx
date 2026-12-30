import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import type { SampleSpecimen } from '../types'
import { validateImageFile } from '../validation'
import { AlertIcon, UploadLeafIcon } from './LeafIcons'

interface DropzoneFormProps {
  previewUrl: string | null
  previewName: string | null
  isLoading: boolean
  error: string | null
  samples: SampleSpecimen[]
  activeSampleId: string | null
  onFileSelected: (file: File) => void
  onValidationError: (message: string) => void
  onSubmitFile: () => void
  onSelectSample: (sample: SampleSpecimen) => void
  onClear: () => void
}

export function DropzoneForm({
  previewUrl,
  previewName,
  isLoading,
  error,
  samples,
  activeSampleId,
  onFileSelected,
  onValidationError,
  onSubmitFile,
  onSelectSample,
  onClear,
}: DropzoneFormProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragActive, setIsDragActive] = useState(false)

  const handleFileCandidate = (file: File | undefined) => {
    if (!file) return
    const validationError = validateImageFile(file)
    if (validationError) {
      onValidationError(validationError)
      inputRef.current?.focus()
      return
    }
    onFileSelected(file)
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    handleFileCandidate(file)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!isDragActive) {
      setIsDragActive(true)
    }
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragActive(false)
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragActive(false)
    const file = event.dataTransfer.files?.[0]
    handleFileCandidate(file)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!previewUrl) {
      onValidationError('Please choose a leaf photograph or pick a sample specimen first.')
      inputRef.current?.focus()
      return
    }
    onSubmitFile()
  }

  const handleClearClick = () => {
    if (inputRef.current) {
      inputRef.current.value = ''
    }
    onClear()
  }

  const describedBy = error ? 'upload-hint upload-error' : 'upload-hint'

  return (
    <section className="panel" aria-labelledby="upload-panel-heading">
      <div className="panel-header">
        <h2 id="upload-panel-heading">Specimen Photograph</h2>
        <p className="panel-lead">
          Upload a clear photo of a single leaf or stem to distinguish{' '}
          <span lang="id">Kemangi</span> from <span lang="id">Seledri</span>.
        </p>
      </div>

      <form
        id="leaf-upload-form"
        className="upload-form"
        action="/api/predict"
        method="post"
        encType="multipart/form-data"
        aria-labelledby="upload-panel-heading"
        onSubmit={handleSubmit}
        noValidate
      >
        <div
          className="dropzone"
          data-drag-active={isDragActive ? 'true' : 'false'}
          data-has-preview={previewUrl ? 'true' : 'false'}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={(event) => {
            const target = event.target as HTMLElement
            if (target.tagName !== 'LABEL' && target.tagName !== 'INPUT') {
              inputRef.current?.click()
            }
          }}
        >
          <input
            ref={inputRef}
            id="leaf-image-input"
            name="image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            onChange={handleInputChange}
          />

          {previewUrl ? (
            <>
              <div className="preview-frame">
                <img
                  src={previewUrl}
                  alt={
                    previewName
                      ? `Selected leaf specimen: ${previewName}`
                      : 'Selected leaf specimen'
                  }
                  width={1600}
                  height={1197}
                  fetchPriority="high"
                  className="preview-image"
                />
              </div>
              <div className="preview-caption">
                <span className="preview-filename">{previewName ?? 'Leaf specimen'}</span>
                <label htmlFor="leaf-image-input" className="dropzone-title">
                  Replace photograph
                </label>
              </div>
              <p id="upload-hint" className="visually-hidden">
                Drag and drop, browse files, or paste a PNG, JPG, or WebP photo up to 10 MB.
              </p>
            </>
          ) : (
            <>
              <UploadLeafIcon className="dropzone-icon" />
              <label htmlFor="leaf-image-input" className="dropzone-title">
                Choose a leaf photograph
              </label>
              <p id="upload-hint" className="dropzone-hint">
                Drag and drop, browse files, or paste from clipboard — PNG, JPG, or WebP up to 10 MB
              </p>
            </>
          )}
        </div>

        {error && (
          <div id="upload-error" role="alert" className="form-error">
            <AlertIcon className="form-error-icon" />
            <span>{error}</span>
          </div>
        )}

        <div className="action-row">
          <button
            id="classify-submit-btn"
            type="submit"
            className="btn btn-primary"
            disabled={isLoading}
          >
            {isLoading ? 'Identifying leaf…' : 'Identify Leaf'}
          </button>

          {previewUrl && (
            <button
              id="clear-selection-btn"
              type="button"
              className="btn btn-secondary"
              disabled={isLoading}
              onClick={handleClearClick}
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {samples.length > 0 && (
        <div className="samples-section">
          <div className="samples-heading-row">
            <h3>Try a sample specimen</h3>
            <span className="samples-note">Instant test</span>
          </div>

          <ul className="samples-grid" role="list">
            {samples.map((sample) => (
              <li key={sample.id}>
                <button
                  id={`sample-btn-${sample.id.replace(/[^a-z0-9]/gi, '-')}`}
                  type="button"
                  className="sample-button"
                  disabled={isLoading}
                  aria-pressed={activeSampleId === sample.id}
                  onClick={() => onSelectSample(sample)}
                >
                  <img
                    src={sample.url}
                    alt={sample.caption}
                    width={320}
                    height={240}
                    loading="lazy"
                    className="sample-thumb"
                  />
                  <span className="sample-name">{sample.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
