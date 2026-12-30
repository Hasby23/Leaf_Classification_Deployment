import type { HealthInfo, PredictionResult, SampleSpecimen } from './types'

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const text = await response.text()
  let parsed: unknown = null

  if (text) {
    try {
      parsed = JSON.parse(text)
    } catch {
      if (!response.ok) {
        throw new Error(`Request failed (${response.status}). Please try again.`)
      }
      throw new Error('Received an unexpected response from the server.')
    }
  }

  if (!response.ok) {
    const message =
      parsed &&
      typeof parsed === 'object' &&
      'error' in parsed &&
      typeof (parsed as { error: unknown }).error === 'string'
        ? (parsed as { error: string }).error
        : `Request failed (${response.status}).`
    throw new Error(message)
  }

  return parsed as T
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthInfo> {
  const response = await fetch('/api/health', { signal })
  return parseJsonResponse<HealthInfo>(response)
}

export async function fetchSamples(signal?: AbortSignal): Promise<SampleSpecimen[]> {
  const response = await fetch('/api/samples', { signal })
  const data = await parseJsonResponse<{ samples: SampleSpecimen[] }>(response)
  return data.samples ?? []
}

export async function predictUploadedFile(file: File): Promise<PredictionResult> {
  const formData = new FormData()
  formData.append('image', file)

  const response = await fetch('/api/predict', {
    method: 'POST',
    body: formData,
  })
  return parseJsonResponse<PredictionResult>(response)
}

export async function predictSampleSpecimen(sampleId: string): Promise<PredictionResult> {
  const response = await fetch('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sample: sampleId }),
  })
  return parseJsonResponse<PredictionResult>(response)
}
