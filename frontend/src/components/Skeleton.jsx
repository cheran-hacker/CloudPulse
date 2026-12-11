export default function Skeleton({ rows = 4, className = "" }) {
  return (
    <div className={`cp-skeleton ${className}`} aria-label="Loading">
      {Array.from({ length: rows }).map((_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}
