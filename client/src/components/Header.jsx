import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/actions/authActions';

export default function Header() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <header className="header">
      <div>
        <p className="eyebrow">{greeting},</p>
        <h1>
          {user?.name || user?.username} <span className="wave">👋</span>
        </h1>
      </div>
      {/* LOGOUT is a plain action: no API call needed, the token is simply thrown away. */}
      <button className="btn-ghost" onClick={() => dispatch(logout())}>
        Log out
      </button>
    </header>
  );
}
