export default function BlockProgress({
  value,
  label = "Progreso",
}: {
  value: number;
  label?: string;
}) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="block-progress" aria-label={`${label}: ${safe}%`}>
      <div>
        <span>{label}</span>
        <b>{safe}%</b>
      </div>
      <i>
        <b style={{ width: `${safe}%` }} />
      </i>
    </div>
  );
}
