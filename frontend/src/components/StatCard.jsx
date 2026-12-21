export default function StatCard({ label, value, helper, icon: Icon, tone = 'brand' }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className={`stat-icon ${tone}`} aria-hidden="true">
            <Icon size={19} />
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {helper && <div className="stat-helper">{helper}</div>}
    </article>
  );
}
