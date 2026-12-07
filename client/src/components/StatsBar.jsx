import { useSelector } from 'react-redux';
import { currentStreak, todayKey } from '../utils/dates';

// Everything shown here is derived from Redux state; nothing is stored twice.
export default function StatsBar() {
  const habits = useSelector((state) => state.habits.items);
  const today = todayKey();
  const doneToday = habits.filter((h) => h.completedDates.includes(today)).length;
  const bestStreak = habits.reduce((best, h) => Math.max(best, currentStreak(h.completedDates)), 0);
  const percent = habits.length ? Math.round((doneToday / habits.length) * 100) : 0;

  return (
    <section className="stats">
      <div className="stat stat-pink">
        <span className="stat-value">
          {doneToday}/{habits.length}
        </span>
        <span className="stat-label">done today</span>
      </div>
      <div className="stat stat-orange">
        <span className="stat-value">🔥 {bestStreak}</span>
        <span className="stat-label">best streak</span>
      </div>
      <div className="stat stat-green">
        <span className="stat-value">{percent}%</span>
        <span className="stat-label">{percent === 100 ? 'perfect day! 🎉' : 'of today'}</span>
        <div className="progress">
          <div style={{ width: `${percent}%` }} />
        </div>
      </div>
    </section>
  );
}
