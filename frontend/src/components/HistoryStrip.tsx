import type { HistoryItem } from '../types'

interface HistoryStripProps {
  items: HistoryItem[]
  activeId: string | null
  onSelect: (item: HistoryItem) => void
  onClearHistory: () => void
}

export function HistoryStrip({
  items,
  activeId,
  onSelect,
  onClearHistory,
}: HistoryStripProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <section className="history-section" aria-labelledby="history-heading">
      <div className="history-header">
        <h2 id="history-heading">Recent Identifications</h2>
        <button
          id="clear-history-btn"
          type="button"
          className="history-clear"
          onClick={onClearHistory}
        >
          Clear history
        </button>
      </div>

      <ul className="history-list" role="list">
        {items.map((item) => {
          const pct = `${(item.result.confidence * 100).toFixed(1)}%`
          const isCurrent = item.id === activeId
          return (
            <li key={item.id}>
              <button
                type="button"
                className="history-item-btn"
                aria-current={isCurrent ? 'true' : undefined}
                onClick={() => onSelect(item)}
              >
                <img
                  src={item.result.image_url}
                  alt={`${item.result.label} specimen`}
                  width={112}
                  height={84}
                  loading="lazy"
                  className="history-thumb"
                />
                <span className="history-meta">
                  <span className="history-label" lang="id">
                    {item.result.label}
                  </span>
                  <span className="history-stats">
                    {pct} · {item.timestamp}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
