import { useSelector } from 'react-redux';
import HabitCard from './HabitCard';

export default function HabitList() {
  const { items, loading, error } = useSelector((state) => state.habits);

  if (loading && items.length === 0) return <p className="muted center">Loading your habits…</p>;

  return (
    <section className="habit-list">
      {error && <p className="error">😬 {error}</p>}
      {items.length === 0 ? (
        <div className="card empty">
          <div className="big-emoji">🌱</div>
          <p>No habits yet. Add your first one above!</p>
        </div>
      ) : (
        items.map((habit) => <HabitCard key={habit.id} habit={habit} />)
      )}
    </section>
  );
}
