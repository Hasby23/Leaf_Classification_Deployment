export type LeafSpecies = 'Kemangi' | 'Seledri'

export interface PredictionResult {
  label: LeafSpecies
  english_name: string
  scientific_name: string
  summary: string
  traits: string[]
  confidence: number
  raw_score: number
  probabilities: {
    Kemangi: number
    Seledri: number
  }
  run_time: number
  image_url: string
  filename: string
  original_filename?: string
  source: 'upload' | 'sample'
  image_dimensions?: {
    width: number
    height: number
  }
}

export interface SampleSpecimen {
  id: string
  name: string
  caption: string
  url: string
}

export interface HealthInfo {
  status: string
  model: string
  input_size: [number, number]
  classes: LeafSpecies[]
  frontend_built: boolean
}

export interface HistoryItem {
  id: string
  timestamp: string
  result: PredictionResult
}
