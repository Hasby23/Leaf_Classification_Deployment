import { useCallback, useEffect, useState } from 'react'
import {
  fetchHealth,
  fetchSamples,
  predictSampleSpecimen,
  predictUploadedFile,
} from './api'
import { DropzoneForm } from './components/DropzoneForm'
import { HistoryStrip } from './components/HistoryStrip'
import { ResultPanel } from './components/ResultPanel'
import type { HealthInfo, HistoryItem, PredictionResult, SampleSpecimen } from './types'
import { validateImageFile } from './validation'

const DEFAULT_TITLE = 'Leaf Classifier — Kemangi & Seledri'

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function App() {
  const [health, setHealth] = useState<HealthInfo | null>(null)
  const [samples, setSamples] = useState<SampleSpecimen[]>([])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [objectPreviewUrl, setObjectPreviewUrl] = useState<string | null>(null)
  const [activeSample, setActiveSample] = useState<SampleSpecimen | null>(null)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    fetchHealth(controller.signal)
      .then((info) => setHealth(info))
      .catch(() => {
        // Health metadata is informational; UI remains usable
      })

    fetchSamples(controller.signal)
      .then((list) => setSamples(list))
      .catch(() => {
        // Samples are optional enhancements
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    return () => {
      if (objectPreviewUrl) {
        URL.revokeObjectURL(objectPreviewUrl)
      }
    }
  }, [objectPreviewUrl])

  useEffect(() => {
    if (result) {
      const pct = `${(result.confidence * 100).toFixed(1)}%`
      document.title = `${result.label} (${pct}) | Leaf Classifier`
    } else {
      document.title = DEFAULT_TITLE
    }
  }, [result])

  const recordPrediction = useCallback((prediction: PredictionResult) => {
    const entry: HistoryItem = {
      id: `${Date.now()}-${prediction.filename}`,
      timestamp: formatClock(new Date()),
      result: prediction,
    }
    setResult(prediction)
    setActiveHistoryId(entry.id)
    setHistory((prev) => [entry, ...prev].slice(0, 8))
    setStatusMessage(
      `Identified as ${prediction.label} (${prediction.english_name}) with ${(
        prediction.confidence * 100
      ).toFixed(1)}% confidence in ${prediction.run_time.toFixed(2)} seconds.`
    )
  }, [])

  const handleFileSelected = useCallback((file: File) => {
    setError(null)
    setActiveSample(null)
    setActiveHistoryId(null)
    setSelectedFile(file)
    setObjectPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })
  }, [])

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items
      if (!items) return
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (!file) continue
          const validationError = validateImageFile(file)
          if (validationError) {
            setError(validationError)
            return
          }
          handleFileSelected(file)
          return
        }
      }
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [handleFileSelected])

  const handleSubmitFile = async () => {
    if (selectedFile) {
      setError(null)
      setIsLoading(true)
      try {
        const prediction = await predictUploadedFile(selectedFile)
        recordPrediction(prediction)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to classify this photograph.')
      } finally {
        setIsLoading(false)
      }
      return
    }

    if (activeSample) {
      await handleSelectSample(activeSample)
      return
    }

    if (result) {
      setError('Upload a new photograph or choose a sample specimen to run another check.')
    }
  }

  const handleSelectSample = async (sample: SampleSpecimen) => {
    setError(null)
    setSelectedFile(null)
    setObjectPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    setActiveSample(sample)
    setIsLoading(true)

    try {
      const prediction = await predictSampleSpecimen(sample.id)
      recordPrediction(prediction)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to classify sample specimen.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    setError(null)
    setSelectedFile(null)
    setActiveSample(null)
    setResult(null)
    setActiveHistoryId(null)
    setStatusMessage('')
    setObjectPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
  }

  const handleSelectHistory = (item: HistoryItem) => {
    setError(null)
    setSelectedFile(null)
    setObjectPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    setActiveSample(
      item.result.source === 'sample'
        ? samples.find((s) => s.id === item.result.filename) ?? null
        : null
    )
    setResult(item.result)
    setActiveHistoryId(item.id)
  }

  const previewUrl = objectPreviewUrl ?? activeSample?.url ?? result?.image_url ?? null
  const previewName =
    selectedFile?.name ?? activeSample?.name ?? result?.original_filename ?? result?.filename ?? null

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to leaf classifier
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <div className="brand-block">
            <div className="brand-mark-row">
              <img
                src="/favicon.svg"
                alt=""
                width={40}
                height={40}
                className="brand-emblem"
              />
              <h1>Leaf Classifier</h1>
            </div>
            <p className="brand-subtitle">
              Botanical CNN identification for <span lang="id">Kemangi</span> (lemon basil) and{' '}
              <span lang="id">Seledri</span> (celery) foliage.
            </p>
          </div>

          <p className="model-meta">
            <span>{health?.model ?? 'leaves_model.keras'}</span>
            <span aria-hidden="true">·</span>
            <span>
              {health ? `${health.input_size[0]}×${health.input_size[1]} RGB` : '32×32 RGB'}
            </span>
          </p>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="container main-stage">
        <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
          {statusMessage}
        </div>

        <div className="workspace-grid">
          <DropzoneForm
            previewUrl={previewUrl}
            previewName={previewName}
            isLoading={isLoading}
            error={error}
            samples={samples}
            activeSampleId={activeSample?.id ?? null}
            onFileSelected={handleFileSelected}
            onValidationError={setError}
            onSubmitFile={handleSubmitFile}
            onSelectSample={handleSelectSample}
            onClear={handleClear}
          />

          <ResultPanel result={result} isLoading={isLoading} />
        </div>

        <HistoryStrip
          items={history}
          activeId={activeHistoryId}
          onSelect={handleSelectHistory}
          onClearHistory={() => {
            setHistory([])
            setActiveHistoryId(null)
          }}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>
            Keras CNN binary leaf classification · <span lang="id">Kemangi</span> &amp;{' '}
            <span lang="id">Seledri</span>
          </span>
          <span>Flask API + React (Vite)</span>
        </div>
      </footer>
    </div>
  )
}
