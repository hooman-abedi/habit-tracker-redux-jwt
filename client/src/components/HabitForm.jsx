import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addHabit } from '../store/actions/habitActions';

const EMOJIS = ['✨', '💧', '📚', '🏃', '🧘', '🥦', '💤', '🎸', '✍️', '🧹'];
const COLORS = ['#ff6b6b', '#ffa94d', '#ffd43b', '#51cf66', '#4dabf7', '#9775fa', '#f783ac'];

export default function HabitForm() {
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [color, setColor] = useState(COLORS[0]);

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    dispatch(addHabit({ name, emoji, color }));
    setName('');
  };

  return (
    <form className="card habit-form" onSubmit={submit}>
      <div className="habit-form-row">
        <span className="emoji-preview" style={{ background: color }}>
          {emoji}
        </span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New habit, e.g. Stretch for 5 minutes" />
        <button className="btn-primary">Add</button>
      </div>
      <div className="pickers">
        <div className="picker">
          {EMOJIS.map((e) => (
            <button type="button" key={e} className={e === emoji ? 'chosen' : ''} onClick={() => setEmoji(e)}>
              {e}
            </button>
          ))}
        </div>
        <div className="picker">
          {COLORS.map((c) => (
            <button
              type="button"
              key={c}
              aria-label={`colour ${c}`}
              className={`swatch ${c === color ? 'chosen' : ''}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      </div>
    </form>
  );
}
