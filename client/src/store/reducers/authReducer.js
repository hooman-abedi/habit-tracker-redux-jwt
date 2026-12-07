// 2 - REDUCER (auth)
// A reducer is a pure function: (currentState, action) => newState.
// It never mutates state or calls APIs; it only describes how state changes.
import { AUTH_REQUEST, AUTH_SUCCESS, AUTH_FAILURE, LOGOUT, SESSION_EXPIRED } from '../actionTypes';

// 0 - STATE: the shape of the auth slice
export const initialAuthState = {
  token: null, // the JWT returned by the server
  user: null,
  loading: false,
  error: null,
};

export default function authReducer(state = initialAuthState, action) {
  switch (action.type) {
    case AUTH_REQUEST:
      return { ...state, loading: true, error: null };
    case AUTH_SUCCESS:
      return { ...state, loading: false, token: action.payload.token, user: action.payload.user };
    case AUTH_FAILURE:
      return { ...state, loading: false, error: action.payload };
    case SESSION_EXPIRED:
      return { ...initialAuthState, error: `${action.payload}. Please log in again.` };
    case LOGOUT:
      return initialAuthState;
    default:
      return state; // unknown action: return the same state untouched
  }
}
