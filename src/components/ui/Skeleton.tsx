export function ProductGridSkeleton() {
  return (
    <div className="listing-grid" aria-busy="true" aria-label="Loading salvaged hardware">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          style={{
            border: '2px solid var(--ink)',
            background: 'var(--bg-surface)',
            padding: '12px',
            boxShadow: 'var(--shadow-hard-sm)',
          }}
        >
          <div
            style={{
              aspectRatio: '4 / 3',
              background: 'linear-gradient(90deg, #e5dfd3 25%, #ede8de 50%, #e5dfd3 75%)',
              marginBottom: '12px',
            }}
          />
          <div style={{ height: 14, width: '40%', background: '#dfd8cb', marginBottom: 8 }} />
          <div style={{ height: 20, width: '85%', background: '#d4ccbd', marginBottom: 12 }} />
          <div style={{ height: 36, width: '100%', background: '#dfd8cb' }} />
        </div>
      ))}
    </div>
  );
}
