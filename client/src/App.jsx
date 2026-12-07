import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AuthForm from './components/AuthForm';
import Header from './components/Header';
import HabitForm from './components/HabitForm';
import HabitList from './components/HabitList';
import StatsBar from './components/StatsBar';
import ReduxPanel from './components/ReduxPanel';
import { fetchHabits } from './store/actions/habitActions';

export default function App() {
  // useSelector reads a piece of state from the store and
  // re-renders this component whenever that piece changes.
  const token = useSelector((state) => state.auth.token);
  const dispatch = useDispatch();

  // If a token was restored from localStorage, load that user's habits.
  useEffect(() => {
    if (token) dispatch(fetchHabits());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      {token ? (
        <div className="layout">
          <main>
            <Header />
            <StatsBar />
            <HabitForm />
            <HabitList />
          </main>
          <ReduxPanel />
        </div>
      ) : (
        <div className="auth-layout">
          <AuthForm />
          <ReduxPanel />
        </div>
      )}
    </div>
  );
}
