import type { KendraChunk } from "../../types";

interface KendraChunksProps {
  chunks: KendraChunk[];
  isLoading?: boolean;
}

function getCategoryIcon(category: KendraChunk["category"]): string {
  switch (category) {
    case "policy":
      return "📋";
    case "faq":
      return "❓";
    case "procedure":
      return "📝";
    default:
      return "📄";
  }
}

function getCategoryColor(category: KendraChunk["category"]): string {
  switch (category) {
    case "policy":
      return "var(--color-accent)";
    case "faq":
      return "var(--color-success)";
    case "procedure":
      return "var(--color-warning)";
    default:
      return "var(--color-text-secondary)";
  }
}

export function KendraChunks({ chunks, isLoading }: KendraChunksProps) {
  return (
    <div className="kendra-panel" style={{ height: "0", overflow: "auto" }}>
      <div className="kendra-header">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
          <path d="M11 8v6" />
          <path d="M8 11h6" />
        </svg>
        <h3>Amazon OpenSearch - Knowledge Base</h3>
        {isLoading && (
          <span className="badge badge-info" style={{ marginLeft: "auto" }}>
            Searching...
          </span>
        )}
      </div>

      <div className="kendra-chunks">
        {chunks.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "var(--spacing-lg)",
              color: "var(--color-text-muted)",
              fontSize: "0.85rem",
            }}
          >
            <div
              style={{
                fontSize: "1.5rem",
                marginBottom: "var(--spacing-sm)",
                opacity: 0.5,
              }}
            >
              🔍
            </div>
            Knowledge base results will appear here based on the conversation
          </div>
        ) : (
          chunks.map((chunk) => (
            <div key={chunk.id} className="kendra-chunk fade-in">
              <div
                className="kendra-chunk-title"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--spacing-xs)",
                }}
              >
                <span>{getCategoryIcon(chunk.category)}</span>
                <span>{chunk.title}</span>
                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: "0.65rem",
                    color: getCategoryColor(chunk.category),
                    textTransform: "uppercase",
                    fontWeight: 600,
                  }}
                >
                  {chunk.category}
                </span>
              </div>
              <p style={{ margin: "4px 0 8px", lineHeight: 1.5 }}>
                {chunk.content}
              </p>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "0.7rem",
                  color: "var(--color-text-muted)",
                }}
              >
                <span>📚 {chunk.source}</span>
                <span
                  style={{
                    color:
                      chunk.relevanceScore > 0.9
                        ? "var(--color-success)"
                        : chunk.relevanceScore > 0.8
                        ? "var(--color-accent)"
                        : "var(--color-text-muted)",
                  }}
                >
                  {Math.round(chunk.relevanceScore * 100)}% relevant
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default KendraChunks;
