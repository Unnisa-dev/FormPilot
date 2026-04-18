import { useState, useCallback } from 'react';
import ChatPane from './components/ChatPane/ChatPane.jsx';
import FormRenderer from './components/FormRenderer/FormRenderer.jsx';
import SchemaDiffPanel from './components/SchemaDiffPanel/SchemaDiffPanel.jsx';
import ExportPanel from './components/ExportPanel/ExportPanel.jsx';
import { generateForm } from './utils/api.js';

import BuilderView from './components/views/BuilderView.jsx';
import SchemaView from './components/views/SchemaView.jsx';
import AnalyticsView from './components/views/AnalyticsView.jsx';
import DocsView from './components/views/DocsView.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('forms');
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [currentSchema, setCurrentSchema] = useState(null);
  const [previousSchema, setPreviousSchema] = useState(null);
  const [currentVersion, setCurrentVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [lastPrompt, setLastPrompt] = useState('');

  const handleSend = useCallback(async (prompt) => {
    setIsLoading(true);
    setLastPrompt(prompt);

    setMessages((prev) => [...prev, { role: 'user', content: prompt }]);

    try {
      const result = await generateForm(prompt, conversationId);

      if (result.status === 'clarification_needed') {
        setConversationId(result.conversationId);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: result.questions.join('\n'),
            type: 'clarification',
            questions: result.questions,
          },
        ]);
      } else if (result.error) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: result.error,
            type: 'error',
          },
        ]);
      } else {
        setConversationId(result.conversationId);
        setPreviousSchema(result.previousSchema || currentSchema);
        setCurrentSchema(result.schema);
        setCurrentVersion(result.version);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: `Form generated successfully (v${result.version}) — ${Object.keys(result.schema.properties || {}).length} fields`,
            type: 'schema',
          },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: error.message || 'Failed to communicate with the backend. Make sure the server is running.',
          type: 'error',
        },
      ]);
    }

    setIsLoading(false);
  }, [conversationId, currentSchema]);

  const handleNewForm = () => {
    setMessages([]);
    setConversationId(null);
    setCurrentSchema(null);
    setPreviousSchema(null);
    setCurrentVersion(0);
    setLastPrompt('');
    setActiveTab('forms');
  };

  const navItem = (id, icon, label) => (
    <button 
      className={`nav-link ${activeTab === id ? 'active' : ''}`} 
      onClick={() => setActiveTab(id)}
      style={{ width: '100%', border: 'none', background: activeTab === id ? 'rgba(139, 92, 246, 0.15)' : 'transparent' }}
    >
      <span className={`material-symbols-outlined ${activeTab === id ? 'icon-fill' : ''}`} style={{ fontSize: '20px' }}>{icon}</span> 
      {label}
    </button>
  );

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <div style={{ background: 'var(--accent-glow)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-symbols-outlined icon-fill text-gradient" style={{ fontSize: '24px' }}>neurology</span>
          </div>
          <div>
            <h1 className="font-headline" style={{ fontSize: '1.25rem', fontWeight: '700', lineHeight:'1.2' }}>Lucid Logic AI</h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Form Assistant</p>
          </div>
        </div>

        <button className="btn-primary" onClick={handleNewForm} style={{ width: '100%', marginBottom: '1.5rem' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
          New Form
        </button>

        <nav className="nav-links">
          {navItem('builder', 'edit_note', 'Builder')}
          {navItem('forms', 'visibility', 'Forms')}
          {navItem('schema', 'difference', 'Schema')}
          {navItem('analytics', 'account_tree', 'Analytics')}
        </nav>

        <div className="nav-links" style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
          {navItem('docs', 'description', 'Docs')}
          <button className="nav-link" onClick={() => alert('Support portal coming soon!')} style={{ width: '100%', textAlign: 'left' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>contact_support</span> Support 
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="main-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            <span>Workspace</span>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>chevron_right</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: '500', textTransform: 'capitalize' }}>{activeTab}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <form className="search-input-wrapper" onSubmit={(e) => { e.preventDefault(); alert("Search integration coming soon"); }}>
              <span className="material-symbols-outlined">search</span>
              <input className="input-base" placeholder="Search forms..." type="text" style={{ paddingLeft: '2.5rem', borderRadius: 'var(--radius-full)' }} />
            </form>

            <button className="btn-icon" title="Notifications" onClick={() => alert("No new notifications")}>
              <span className="material-symbols-outlined">notifications</span>
            </button>

            {currentVersion > 0 ? (
              <span className="badge badge-primary">Schema v{currentVersion}</span>
            ) : null}
          </div>
        </header>

        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex' }}>
          {activeTab === 'forms' && (
            <div className="content-grid" style={{ width: '100%' }}>
              <section className="chat-section">
                <ChatPane messages={messages} onSend={handleSend} isLoading={isLoading} />
              </section>

              <section className="view-section">
                <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <h2 className="font-headline" style={{ fontSize: '2.25rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>Form Management</h2>
                      <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: '1.5' }}>
                        Review, edit, and publish your generated schemas. AI-assisted forms are marked for quick validation.
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button className="panel-btn" onClick={() => alert('Filter applied')}>Filter</button>
                      <button className="panel-btn" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>Export</button>
                    </div>
                  </div>

                  <FormRenderer schema={currentSchema} />

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
                    <SchemaDiffPanel previousSchema={previousSchema} currentSchema={currentSchema} />
                    <ExportPanel schema={currentSchema} lastPrompt={lastPrompt} />
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'builder' && (
            <section className="view-section" style={{ width: '100%' }}>
               <BuilderView schema={currentSchema} />
            </section>
          )}

          {activeTab === 'schema' && (
            <section className="view-section" style={{ width: '100%' }}>
               <SchemaView previousSchema={previousSchema} currentSchema={currentSchema} />
            </section>
          )}

          {activeTab === 'analytics' && (
            <section className="view-section" style={{ width: '100%' }}>
              <AnalyticsView />
            </section>
          )}

          {activeTab === 'docs' && (
            <section className="view-section" style={{ width: '100%' }}>
              <DocsView />
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
