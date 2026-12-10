const accentStyles = {
  tide: { background: 'var(--tide-50)', color: 'var(--tide-600)' },
  ember: { background: 'var(--ember-50)', color: 'var(--ember-600)' },
  gold: { background: 'var(--gold-50)', color: 'var(--gold-600)' },
  violet: { background: 'var(--violet-50)', color: 'var(--violet-600)' }
};

export function StatCard({ label, value, accent = 'tide', icon: Icon, symbol }) {
  const style = accentStyles[accent] || accentStyles.tide;

  return (
    <section className="stat-card">
      <div>
        <b>{value}</b>
        <span>{label}</span>
      </div>
      <span className="ic" style={style}>
        {symbol || (Icon ? <Icon size={20} aria-hidden="true" /> : null)}
      </span>
    </section>
  );
}
