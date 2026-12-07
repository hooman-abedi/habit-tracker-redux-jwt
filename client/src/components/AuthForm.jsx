import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authenticate } from '../store/actions/authActions';

export default function AuthForm() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: 'demo', name: '', password: 'habit123' });

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    // Dispatch a thunk: it calls the API, then dispatches AUTH_SUCCESS or AUTH_FAILURE.
    dispatch(authenticate(mode, form));
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setForm({ username: '', name: '', password: '' });
  };

  return (
    <form className="card auth-card" onSubmit={submit}>
      <div className="logo-bounce">🦸</div>
      <h1>Habit Hero</h1>
      <p className="tagline">Build tiny habits. Keep your streaks alive. Powered by Redux + JWT.</p>

      <div className="tabs">
        <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => mode !== 'login' && switchMode()}>
          Log in
        </button>
        <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => mode !== 'register' && switchMode()}>
          Sign up
        </button>
      </div>

      <label>
        Username
        <input name="username" value={form.username} onChange={update} autoComplete="username" required />
      </label>
      {mode === 'register' && (
        <label>
          Display name
          <input name="name" value={form.name} onChange={update} placeholder="What should we call you?" />
        </label>
      )}
      <label>
        Password
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={update}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          minLength={mode === 'register' ? 6 : undefined}
          required
        />
      </label>

      {error && <p className="error">😬 {error}</p>}

      <button className="btn-primary" disabled={loading}>
        {loading ? 'Getting your token…' : mode === 'login' ? 'Log in 🚀' : 'Create account 🎉'}
      </button>
      {mode === 'login' && (
        <p className="hint">
          Demo account: <code>demo</code> / <code>habit123</code>
        </p>
      )}
    </form>
  );
}
