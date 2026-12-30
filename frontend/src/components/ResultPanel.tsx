import type { PredictionResult } from '../types'
import { KemangiIcon, SeledriIcon } from './LeafIcons'

interface ResultPanelProps {
  result: PredictionResult | null
  isLoading: boolean
}

function formatPercent(probability: number): string {
  return `${(probability * 100).toFixed(1)}%`
}

function formatRuntime(seconds: number): string {
  if (seconds < 1) {
    return `${Math.round(seconds * 1000)} ms`
  }
  return `${seconds.toFixed(2)} s`
}

export function ResultPanel({ result, isLoading }: ResultPanelProps) {
  if (isLoading) {
    return (
      <section className="panel" aria-labelledby="result-panel-heading">
        <div className="panel-header">
          <h2 id="result-panel-heading">Classification Result</h2>
          <p className="panel-lead">Running convolutional neural network inference on CPU.</p>
        </div>
        <div className="loading-state">
          <label id="progress-label" htmlFor="classification-progress" className="loading-label">
            Analyzing leaf structure and margins…
          </label>
          <progress
            id="classification-progress"
            className="leaf-progress"
            aria-labelledby="progress-label"
          />
        </div>
      </section>
    )
  }

  if (!result) {
    return (
      <section className="panel" aria-labelledby="result-panel-heading">
        <div className="panel-header">
          <h2 id="result-panel-heading">Species Field Guide</h2>
          <p className="panel-lead">
            Select a photograph or click any sample specimen to inspect class probabilities and
            inference metrics.
          </p>
        </div>

        <div className="guide-species-grid">
          <article className="guide-species-card">
            <div className="guide-species-head">
              <span className="species-mark" data-species="Kemangi">
                <KemangiIcon />
              </span>
              <div>
                <h3 lang="id">Kemangi</h3>
                <p className="guide-species-common">Lemon Basil</p>
                <p className="guide-species-meta" lang="la">
                  Ocimum × africanum
                </p>
              </div>
            </div>
            <p className="guide-species-desc">
              Single oval-shaped leaves with smooth or gently curved edges and soft matte texture.
            </p>
          </article>

          <article className="guide-species-card">
            <div className="guide-species-head">
              <span className="species-mark" data-species="Seledri">
                <SeledriIcon />
              </span>
              <div>
                <h3 lang="id">Seledri</h3>
                <p className="guide-species-common">Celery</p>
                <p className="guide-species-meta" lang="la">
                  Apium graveolens
                </p>
              </div>
            </div>
            <p className="guide-species-desc">
              Deeply lobed, sharply toothed compound leaflets branching from slender ribbed stalks.
            </p>
          </article>
        </div>

        <details className="tech-details">
          <summary>How this classifier works</summary>
          <dl className="tech-dl">
            <div>
              <dt>Architecture</dt>
              <dd>2-block Keras CNN</dd>
            </div>
            <div>
              <dt>Model Input</dt>
              <dd>32 × 32 RGB [0–1]</dd>
            </div>
            <div>
              <dt>Decision Boundary</dt>
              <dd>Sigmoid ≤ 0.50 Kemangi</dd>
            </div>
          </dl>
        </details>
      </section>
    )
  }

  const kemangiPct = Number((result.probabilities.Kemangi * 100).toFixed(2))
  const seledriPct = Number((result.probabilities.Seledri * 100).toFixed(2))

  return (
    <section className="panel" aria-labelledby="result-panel-heading">
      <h2 id="result-panel-heading" className="visually-hidden">
        Classification Result
      </h2>

      <div key={`${result.filename}-${result.run_time}`} className="result-reveal">
        <div className="verdict-header">
          <div className="verdict-identity">
            <span className="species-mark" data-species={result.label}>
              {result.label === 'Kemangi' ? <KemangiIcon /> : <SeledriIcon />}
            </span>
            <div>
              <span className="verdict-eyebrow">Predicted Species</span>
              <p className="verdict-name" lang="id">
                {result.label}
              </p>
              <p className="verdict-taxonomy">
                {result.english_name} · <i lang="la">{result.scientific_name}</i>
              </p>
            </div>
          </div>

          <div className="confidence-callout">
            <span className="confidence-value">{formatPercent(result.confidence)}</span>
            <span className="confidence-sub">{formatRuntime(result.run_time)}</span>
          </div>
        </div>

        <div className="probability-list">
          <h3>Class Probabilities</h3>

          <div className="probability-row">
            <div className="probability-label-row">
              <label htmlFor="prob-kemangi" className="probability-name">
                <span lang="id">Kemangi</span> <span>(Lemon Basil)</span>
              </label>
              <span className="probability-pct">{formatPercent(result.probabilities.Kemangi)}</span>
            </div>
            <progress
              id="prob-kemangi"
              className="leaf-progress"
              data-species="Kemangi"
              max={100}
              value={kemangiPct}
            />
          </div>

          <div className="probability-row">
            <div className="probability-label-row">
              <label htmlFor="prob-seledri" className="probability-name">
                <span lang="id">Seledri</span> <span>(Celery)</span>
              </label>
              <span className="probability-pct">{formatPercent(result.probabilities.Seledri)}</span>
            </div>
            <progress
              id="prob-seledri"
              className="leaf-progress"
              data-species="Seledri"
              max={100}
              value={seledriPct}
            />
          </div>
        </div>

        <div className="species-notes">
          <h3>Key Botanical Traits</h3>
          <p className="panel-lead">{result.summary}</p>
          <ul className="traits-list">
            {result.traits.map((trait) => (
              <li key={trait}>{trait}</li>
            ))}
          </ul>
        </div>

        <details className="tech-details">
          <summary>Model &amp; preprocessing details</summary>
          <dl className="tech-dl">
            <div>
              <dt>Sigmoid Output</dt>
              <dd>{result.raw_score.toFixed(4)}</dd>
            </div>
            <div>
              <dt>Inference Time</dt>
              <dd>{result.run_time.toFixed(4)} s</dd>
            </div>
            <div>
              <dt>Resized Input</dt>
              <dd>32 × 32 RGB</dd>
            </div>
            {result.image_dimensions && (
              <div>
                <dt>Source Resolution</dt>
                <dd>
                  {result.image_dimensions.width} × {result.image_dimensions.height}
                </dd>
              </div>
            )}
          </dl>
        </details>
      </div>
    </section>
  )
}
