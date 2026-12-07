// 3 - ACTIONS (auth)
// Action creators are functions that return action objects.
// The async ones ("thunks") return a function instead; the redux-thunk
// middleware runs it and gives it `dispatch`, so it can dispatch
// several plain actions over the course of an API call.
import { AUTH_REQUEST, AUTH_SUCCESS, AUTH_FAILURE, LOGOUT, SESSION_EXPIRED } from '../actionTypes';
import { api } from '../../api';
import { fetchHabits } from './habitActions';

export const authRequest = () => ({ type: AUTH_REQUEST });
export const authSuccess = (token, user) => ({ type: AUTH_SUCCESS, payload: { token, user } });
export const authFailure = (error) => ({ type: AUTH_FAILURE, payload: error });
export const logout = () => ({ type: LOGOUT });
export const sessionExpired = (message) => ({ type: SESSION_EXPIRED, payload: message });

// mode is "login" or "register"
export const authenticate = (mode, credentials) => async (dispatch) => {
  dispatch(authRequest()); // 4 - DISPATCH: send the action to the store
  try {
    const { token, user } = await api(`/auth/${mode}`, { method: 'POST', body: credentials });
    dispatch(authSuccess(token, user)); // the JWT now lives in Redux state
    dispatch(fetchHabits());
  } catch (err) {
    dispatch(authFailure(err.message));
  }
};
