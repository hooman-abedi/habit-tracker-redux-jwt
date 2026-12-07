import { useDispatch } from 'react-redux';
import { toggleHabit, deleteHabit } from '../store/actions/habitActions';
import { currentStreak, lastNDays, todayKey } from '../utils/dates';

export default function HabitCard({ habit }) {
  const dispatch = useDispatch();
  const today = todayKey();
  const doneToday = habit.completedDates.includes(today);
  const streak = currentStreak(habit.completedDates);

  return (
    <article className={`card habit ${doneToday ? 'done' : ''}`} style={{ '--habit': habit.color }}>
      <button
        className="check"
        onClick={() => dispatch(toggleHabit(habit.id))}
        aria-label={doneToday ? 'Mark as not done today' : 'Mark as done today'}
      >
        {doneToday ? '✓' : habit.emoji}
      </button>

      <div className="habit-body">
        <h3>{habit.name}</h3>
        {/* Last 7 days. Click a dot to fix a missed day. */}
        <div className="week">
          {lastNDays(7).map((day) => (
            <button
              key={day.key}
              className={`day ${habit.completedDates.includes(day.key) ? 'on' : ''} ${day.key === today ? 'today' : ''}`}
              onClick={() => dispatch(toggleHabit(habit.id, day.key))}
              title={day.key}
            >
              {day.label}
            </button>
          ))}
        </div>
      </div>

      <div className="streak" title="Current streak">
        <span className={streak > 0 ? 'flame' : 'flame off'}>🔥</span>
        <strong>{streak}</strong>
        <small>day{streak === 1 ? '' : 's'}</small>
      </div>

      <button className="delete" onClick={() => dispatch(deleteHabit(habit.id))} aria-label="Delete habit">
        ✕
      </button>
    </article>
  );
}
