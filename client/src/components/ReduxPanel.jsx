import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { decodeToken } from '../utils/jwt';

// A learning panel: shows the JWT taken apart, the dispatched actions,
// and a snapshot of the store's state, all read live from Redux.
export default function ReduxPanel() {
  const token = useSelector((state) => state.auth.token);
  const actionLog = useSelector((state) => state.actionLog);
  const auth = useSelector((s) => s.auth);
  const habits = useSelector((s) => s.habits);
  const [tab, setTab] = useState('jwt');

  return (
    <aside className="card panel">
      <div className="panel-title">
        <span>🔬</span> Under the hood
      </div>
      <div className="tabs small">
        {['jwt', 'actions', 'state'].map((t) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t === 'jwt' ? 'JWT' : t === 'actions' ? 'Actions' : 'State'}
          </button>
        ))}
      </div>

      {tab === 'jwt' && <TokenView token={token} />}

      {tab === 'actions' && (
        <ol className="log">
          {actionLog.length === 0 && <li className="muted">No actions yet. Try logging in!</li>}
          {actionLog.map((a, i) => (
            <li key={i} className={a.type.split('/')[0]}>
              <code>{a.type}</code>
              <span>{a.at}</span>
            </li>
          ))}
        </ol>
      )}

      {tab === 'state' && (
        <pre className="state-json">
          {JSON.stringify(
            {
              auth: { ...auth, token: auth.token ? auth.token.slice(0, 24) + '…' : null },
              habits: { ...habits, items: `[${habits.items.length} habits]` },
              actionLog: `[${actionLog.length} entries]`,
            },
            null,
            2
          )}
        </pre>
      )}
    </aside>
  );
}

function TokenView({ token }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!token) {
    return (
      <p className="muted">
        No token yet. When you log in, the server signs a JWT and Redux stores it in <code>state.auth.token</code>.
      </p>
    );
  }

  const decoded = decodeToken(token);
  const [h, p, s] = token.split('.');
  const secondsLeft = decoded ? Math.max(0, Math.round(decoded.payload.exp - now / 1000)) : 0;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="token-view">
      <p className="raw-token">
        <span className="t-header">{h}</span>.<span className="t-payload">{p}</span>.<span className="t-sig">{s}</span>
      </p>
      <div className="token-part t-header-bg">
        <strong>Header</strong>
        <pre>{JSON.stringify(decoded?.header, null, 2)}</pre>
      </div>
      <div className="token-part t-payload-bg">
        <strong>Payload (claims)</strong>
        <pre>{JSON.stringify(decoded?.payload, null, 2)}</pre>
      </div>
      <div className="token-part t-sig-bg">
        <strong>Signature</strong>
        <p>HMAC-SHA256 of header + payload using the server's secret. Only the server can check it.</p>
      </div>
      <p className="expiry">
        ⏳ Expires in <strong>{mm}:{ss}</strong>
      </p>
    </div>
  );
}
