// 3 - ACTIONS (habits)
// Every request reads the JWT from the store with getState() and sends it
// to the server. If the server answers 401 (expired or bad token),
// we dispatch SESSION_EXPIRED and the auth reducer logs the user out.
import {
  HABITS_LOADING,
  HABITS_LOADED,
  HABITS_ERROR,
  HABIT_ADDED,
  HABIT_UPDATED,
  HABIT_DELETED,
  SESSION_EXPIRED,
} from '../actionTypes';
import { api } from '../../api';
import { todayKey } from '../../utils/dates';

const habitsLoaded = (habits) => ({ type: HABITS_LOADED, payload: habits });
const habitAdded = (habit) => ({ type: HABIT_ADDED, payload: habit });
const habitUpdated = (habit) => ({ type: HABIT_UPDATED, payload: habit });
const habitDeleted = (id) => ({ type: HABIT_DELETED, payload: id });

// Shared helper: call the API with the current token and handle errors in one place.
const withToken = (request) => async (dispatch, getState) => {
  const { token } = getState().auth;
  try {
    return await request(token);
  } catch (err) {
    if (err.status === 401) dispatch({ type: SESSION_EXPIRED, payload: err.message });
    else dispatch({ type: HABITS_ERROR, payload: err.message });
    return null;
  }
};

export const fetchHabits = () => async (dispatch) => {
  dispatch({ type: HABITS_LOADING });
  const habits = await dispatch(withToken((token) => api('/habits', { token })));
  if (habits) dispatch(habitsLoaded(habits));
};

export const addHabit = (habit) => async (dispatch) => {
  const created = await dispatch(withToken((token) => api('/habits', { method: 'POST', body: habit, token })));
  if (created) dispatch(habitAdded(created));
};

export const toggleHabit = (id, date = todayKey()) => async (dispatch) => {
  const updated = await dispatch(
    withToken((token) => api(`/habits/${id}/toggle`, { method: 'PATCH', body: { date }, token }))
  );
  if (updated) dispatch(habitUpdated(updated));
};

export const deleteHabit = (id) => async (dispatch) => {
  const result = await dispatch(withToken((token) => api(`/habits/${id}`, { method: 'DELETE', token })));
  if (result) dispatch(habitDeleted(id));
};
