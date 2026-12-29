import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { useDashboardStore } from './store.js';
import './style.css';

function Chart({ widget }) {
  const total = widget.stats.reduce((sum, item) => sum + item.value, 0);
  let progress = 0;
  const stops = widget.stats.map((item) => {
    const start = progress;
    progress += item.value / total * 100;
    return `${item.color} ${start}% ${progress}%`;
  });
  return (
    <div className={`chart ${widget.type}`}>
      {widget.type === 'donut' ? (
        <div className="ring" style={{ background: `conic-gradient(${stops.join(',')})` }}>
          <div className="ring-center"><strong>{total}</strong><small>Total</small></div>
        </div>
      ) : (
        <div className="bar-summary"><strong>{total}</strong><span>issues detected</span>
          <div className="bar">{widget.stats.map(item =>
            <span key={item.label} style={{ width: `${item.value / total * 100}%`, background: item.color }} />
          )}</div>
        </div>
      )}
      <ul className="legend">
        {widget.stats.map(item => <li key={item.label}><i style={{ background: item.color }} /><span>{item.label}</span><b>{item.value}</b></li>)}
      </ul>
    </div>
  );
}

function WidgetCard({ categoryId, widget }) {
  const setWidgetVisible = useDashboardStore(state => state.setWidgetVisible);
  return <article className="widget">
    <div className="widget-heading"><h3>{widget.name}</h3>
      <button className="icon remove" title="Remove widget" aria-label={`Remove ${widget.name}`}
        onClick={() => setWidgetVisible(categoryId, widget.id, false)}>×</button>
    </div>
    {widget.stats ? <Chart widget={widget} /> : widget.type === 'empty' ?
      <div className="empty"><div className="empty-icon"><i/><i/><i/></div><p>{widget.text}</p></div> :
      <p className="custom-text">{widget.text}</p>}
  </article>;
}

function WidgetPanel({ categoryId, onClose }) {
  const categories = useDashboardStore(state => state.categories);
  const addWidget = useDashboardStore(state => state.addWidget);
  const applyVisibility = useDashboardStore(state => state.applyVisibility);
  const [activeId, setActiveId] = useState(categoryId);
  const category = categories.find(item => item.id === activeId);
  const [selection, setSelection] = useState(() =>
    Object.fromEntries(categories.map(item => [item.id, item.widgets.filter(w => w.visible).map(w => w.id)]))
  );
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    const close = event => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [onClose]);

  function toggle(id) {
    setSelection(prev => ({ ...prev, [activeId]: prev[activeId].includes(id)
      ? prev[activeId].filter(item => item !== id) : [...prev[activeId], id] }));
  }
  function save() {
    categories.forEach(item => applyVisibility(item.id, selection[item.id]));
    onClose();
  }
  function createWidget(event) {
    event.preventDefault();
    if (!name.trim() || !text.trim()) {
      setError('Please enter a widget name and some text.');
      return;
    }
    categories.forEach(item => applyVisibility(item.id, selection[item.id]));
    addWidget(activeId, name.trim(), text.trim());
    onClose();
  }
  const matches = category.widgets.filter(w => (w.name + ' ' + w.text).toLowerCase().includes(filter.toLowerCase()));
  return <div className="overlay" onClick={onClose}>
    <aside className="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title" onClick={e => e.stopPropagation()}>
      <div className="panel-header"><h2 id="panel-title">Manage widgets</h2><button className="icon" onClick={onClose} aria-label="Close">×</button></div>
      <div className="panel-content">
        <p className="panel-intro">Select the widgets you want to display on your dashboard.</p>
        <div className="tabs" role="group" aria-label="Categories">
          {categories.map(item => <button key={item.id} onClick={() => { setActiveId(item.id); setFilter(''); }} className={item.id === activeId ? 'active' : ''}>{item.id.toUpperCase()}</button>)}
        </div>
        <input className="panel-search" aria-label="Filter category widgets" placeholder="Find widgets in this category" value={filter} onChange={e => setFilter(e.target.value)} />
        <div className="check-list">
          {matches.map(widget => <label key={widget.id}><input type="checkbox" checked={selection[activeId].includes(widget.id)} onChange={() => toggle(widget.id)} /><span>{widget.name}<small>{widget.text}</small></span></label>)}
          {!matches.length && <p className="muted">No matching widgets.</p>}
        </div>
        <form className="new-widget" onSubmit={createWidget}>
          <h3>Create a widget</h3>
          <label htmlFor="widget-name">Widget name</label>
          <input id="widget-name" value={name} onChange={e => { setName(e.target.value); setError(''); }} maxLength={80} placeholder="e.g. Network Alerts" />
          <label htmlFor="widget-text">Widget text</label>
          <textarea id="widget-text" value={text} onChange={e => { setText(e.target.value); setError(''); }} maxLength={500} rows="4" placeholder="Enter the content to display" />
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" type="submit">Create widget</button>
        </form>
      </div>
      <footer className="panel-footer"><button className="secondary" onClick={onClose}>Cancel</button><button className="primary" onClick={save}>Apply changes</button></footer>
    </aside>
  </div>;
}

function App() {
  const categories = useDashboardStore(state => state.categories);
  const setWidgetVisible = useDashboardStore(state => state.setWidgetVisible);
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState(null);
  const query = search.trim().toLowerCase();
  const matchingWidgets = categories.flatMap(category => category.widgets
    .filter(widget => (widget.name + ' ' + widget.text).toLowerCase().includes(query))
    .map(widget => ({ ...widget, category })));
  const visibleCount = categories.reduce((sum, category) => sum + category.widgets.filter(w => w.visible).length, 0);
  return <>
    <header className="topbar"><a className="brand" href="#"><span className="brandmark">S</span> Security Dashboard</a>
      <div className="search"><span aria-hidden="true">⌕</span><input aria-label="Search all widgets" placeholder="Search widgets..." value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button className="icon" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
        {query && <div className="search-results"><p>{matchingWidgets.length} matching widgets</p>
          {matchingWidgets.map(widget => <div className="result" key={widget.id}>
            <div><strong>{widget.name}</strong><small>{widget.category.name}</small></div>
            <button className="secondary" onClick={() => { if (!widget.visible) setWidgetVisible(widget.category.id, widget.id, true); setSearch(''); requestAnimationFrame(() => document.getElementById(widget.category.id)?.scrollIntoView({behavior:'smooth'})); }}>{widget.visible ? 'View' : 'Add'}</button>
          </div>)}
          {!matchingWidgets.length && <p>No widgets found.</p>}
        </div>}
      </div>
    </header>
    <main>
      <div className="page-heading"><div><span className="breadcrumb">Overview / Dashboard</span><h1>CNAPP Dashboard</h1><p>{visibleCount} active widgets across {categories.length} categories</p></div>
        <button className="primary" onClick={() => setPanel(categories[0].id)}>＋ Add widget</button>
      </div>
      {categories.map(category => <section className="category" key={category.id} id={category.id}>
        <div className="category-header"><h2>{category.name}</h2><span>{category.widgets.filter(w => w.visible).length} widgets</span></div>
        <div className="widgets">
          {category.widgets.filter(widget => widget.visible).map(widget => <WidgetCard key={widget.id} categoryId={category.id} widget={widget} />)}
          <button className="add-card" onClick={() => setPanel(category.id)}><span>+</span> Add widget</button>
        </div>
      </section>)}
      <footer className="dashboard-footer">Cloud security overview · Demo data</footer>
    </main>
    {panel && <WidgetPanel categoryId={panel} onClose={() => setPanel(null)} />}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
