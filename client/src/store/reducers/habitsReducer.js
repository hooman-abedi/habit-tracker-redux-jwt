// 2 - REDUCER (habits)
import {
  HABITS_LOADING,
  HABITS_LOADED,
  HABITS_ERROR,
  HABIT_ADDED,
  HABIT_UPDATED,
  HABIT_DELETED,
  LOGOUT,
  SESSION_EXPIRED,
} from '../actionTypes';

// 0 - STATE: the shape of the habits slice
const initialState = { items: [], loading: false, error: null };

export default function habitsReducer(state = initialState, action) {
  switch (action.type) {
    case HABITS_LOADING:
      return { ...state, loading: true, error: null };
    case HABITS_LOADED:
      return { ...state, loading: false, items: action.payload };
    case HABITS_ERROR:
      return { ...state, loading: false, error: action.payload };
    case HABIT_ADDED:
      return { ...state, items: [...state.items, action.payload] };
    case HABIT_UPDATED:
      return { ...state, items: state.items.map((h) => (h.id === action.payload.id ? action.payload : h)) };
    case HABIT_DELETED:
      return { ...state, items: state.items.filter((h) => h.id !== action.payload) };
    // Several reducers can respond to the same action:
    // logging out clears the habits as well as the token.
    case LOGOUT:
    case SESSION_EXPIRED:
      return initialState;
    default:
      return state;
  }
}
