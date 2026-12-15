const TABS = ['All', 'Applied', 'Interviewing', 'Offer', 'Rejected'];

export default function StatusFilter({ active, onChange, apps }) {
  const getCount = (tab) =>
    tab === 'All' ? apps.length : apps.filter((a) => a.status === tab).length;

  return (
    <div className="filter-bar">
      {TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          className={`filter-pill ${active === tab ? 'active' : ''}`}
          onClick={() => onChange(tab)}
        >
          {tab} ({getCount(tab)})
        </button>
      ))}
    </div>
  );
}