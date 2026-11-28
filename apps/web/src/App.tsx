import { useState, type FormEvent } from 'react';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import AircraftRegistry from './modules/AircraftRegistry';

function Brand() {
  return <a className="brand" href="/" aria-label="HangarIQ home"><span className="brand-mark">H</span><span>Hangar<span className="brand-light">IQ</span></span></a>;
}

function AuthScreen() {
  const { login, register, error, clearError } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'register') await register(name, email, password);
      else await login(email, password);
    } catch { /* Provider exposes a safe user-facing error. */ }
    finally { setSubmitting(false); }
  };

  return (
    <main className="auth-shell">
      <nav className="topbar"><Brand /><span className="environment">SECURE WORKSPACE</span></nav>
      <section className="auth-layout">
        <div className="auth-copy">
          <p className="eyebrow">AVIATION OPERATIONS · BUILT FOR TRACEABILITY</p>
          <h1>Maintenance clarity.<br /><span>Fleet confidence.</span></h1>
          <p className="intro">A secure operational workspace for aircraft records, maintenance execution, component history and fleet reliability intelligence.</p>
          <div className="trust-note"><span className="status-dot" /> Tenant-aware access controls · Human-reviewed workflows</div>
        </div>
        <form className="auth-card" onSubmit={submit}>
          <p className="eyebrow">HANGARIQ ACCOUNT</p>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="form-subtitle">{mode === 'login' ? 'Sign in to continue to your maintenance workspace.' : 'Start with your personal account, then create your organization.'}</p>
          {mode === 'register' && <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required autoComplete="name" /></label>}
          <label>Work email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} maxLength={128} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
          {mode === 'register' && <p className="input-hint">Use at least 12 characters, including a letter and a number.</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" disabled={submitting}>{submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          <p className="switch-mode">{mode === 'login' ? 'New to HangarIQ?' : 'Already have an account?'} <button type="button" className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); clearError(); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
        </form>
      </section>
      <footer><span>HANGARIQ / ENTERPRISE FOUNDATION</span><span>Synthetic demo data only</span></footer>
    </main>
  );
}

function Workspace() {
  const { user, organizations, activeOrganizationId, accessToken, setActiveOrganizationId, createOrganization, logout, error, clearError } = useAuth();
  const [organizationName, setOrganizationName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const submitOrganization = async (event: FormEvent) => {
    event.preventDefault();
    setCreating(true);
    setCreateError('');
    try { await createOrganization(organizationName); setOrganizationName(''); }
    catch (cause) { setCreateError(cause instanceof Error ? cause.message : 'Could not create organization'); }
    finally { setCreating(false); }
  };

  const activeOrganization = organizations.find((item) => item.organization._id === activeOrganizationId);

  return (
    <main className="shell workspace-shell">
      <nav className="topbar"><Brand /><div className="user-menu"><span>{user?.name}</span><button className="secondary-button" onClick={() => void logout()}>Sign out</button></div></nav>
      <section className="workspace-hero">
        <p className="eyebrow">ENTERPRISE WORKSPACE · MILESTONE 2</p>
        <h1>Your operations,<br /><span>securely organized.</span></h1>
        <p className="intro">Your account is authenticated. Organization membership determines which tenant data and actions are available.</p>
      </section>
      <section className="organization-panel">
        <div><p className="eyebrow">ORGANIZATION CONTEXT</p><h2>Choose your workspace</h2><p className="form-subtitle">Every organization is isolated and access is verified on the server.</p></div>
        {organizations.length > 0 && <label className="organization-select">Active organization<select value={activeOrganizationId} onChange={(event) => setActiveOrganizationId(event.target.value)}>{organizations.map((item) => <option key={item.organization._id} value={item.organization._id}>{item.organization.name} · {item.role}</option>)}</select></label>}
        {activeOrganization ? <div className="active-org"><span className="status-dot" /><div><strong>{activeOrganization.organization.name}</strong><small>{activeOrganization.organization.slug} · Role: {activeOrganization.role}</small></div></div> : <div className="empty-state"><strong>No organization yet</strong><p>Create an organization to establish your first tenant workspace.</p></div>}
        <form className="create-org-form" onSubmit={submitOrganization}>
          <label>Create an organization<input value={organizationName} onChange={(event) => setOrganizationName(event.target.value)} minLength={2} maxLength={120} placeholder="e.g. Northstar Aviation MRO" required /></label>
          <button className="primary-button" disabled={creating}>{creating ? 'Creating…' : 'Create organization'}</button>
        </form>
        {(createError || error) && <p className="form-error" role="alert">{createError || error}<button className="text-button" onClick={() => { setCreateError(''); clearError(); }}>Dismiss</button></p>}
      </section>
      {activeOrganization && accessToken && <AircraftRegistry organizationId={activeOrganization.organization._id} accessToken={accessToken} role={activeOrganization.role} />}
      <section className="capabilities">
        <div className="section-heading"><div><p className="eyebrow">ACCESS FOUNDATION</p><h2>Built for controlled collaboration</h2></div><p className="section-note">Organization-scoped roles are checked by the API on every tenant request.</p></div>
        <div className="capability-grid">
          <article className="capability-card"><span className="card-number">01</span><h3>Owner & admin</h3><p>Manage organization membership and workspace access.</p></article>
          <article className="capability-card"><span className="card-number">02</span><h3>Maintenance manager</h3><p>Designed for planning and operational coordination workflows.</p></article>
          <article className="capability-card"><span className="card-number">03</span><h3>Technician</h3><p>Role boundary for assigned maintenance execution tasks.</p></article>
          <article className="capability-card"><span className="card-number">04</span><h3>Viewer</h3><p>Read-only access profile for operational visibility.</p></article>
        </div>
      </section>
      <footer><span>HANGARIQ / AUTHENTICATED WORKSPACE</span><span>Safety-critical decisions remain with authorized professionals</span></footer>
    </main>
  );
}

function ProtectedWorkspace() {
  const { user, loading } = useAuth();
  if (loading) return <main className="loading-screen"><Brand /><p>Restoring secure session…</p></main>;
  return user ? <Workspace /> : <AuthScreen />;
}

export default function App() {
  return <AuthProvider><ProtectedWorkspace /></AuthProvider>;
}
