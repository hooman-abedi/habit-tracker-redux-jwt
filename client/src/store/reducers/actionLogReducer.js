// 2 - REDUCER (action log)
// This reducer handles EVERY action and records it, so the "Redux Flow"
// panel in the UI can show each action as it is dispatched.
const MAX_ENTRIES = 12;

export default function actionLogReducer(state = [], action) {
  if (action.type.startsWith('@@redux')) return state; // skip Redux's internal init actions
  const entry = { type: action.type, at: new Date().toLocaleTimeString() };
  return [entry, ...state].slice(0, MAX_ENTRIES);
}
