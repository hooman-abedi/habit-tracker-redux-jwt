// 1 - STORE
// The store holds the whole app's state in one object. You can:
//   store.getState()          read the current state
//   store.dispatch(action)    send an action, which runs the reducers
//   store.subscribe(listener) run code after every state change
import { legacy_createStore as createStore, combineReducers, applyMiddleware, compose } from 'redux';
import { thunk } from 'redux-thunk';
import authReducer, { initialAuthState } from './reducers/authReducer';
import habitsReducer from './reducers/habitsReducer';
import actionLogReducer from './reducers/actionLogReducer';
import { isTokenExpired } from '../utils/jwt';

// combineReducers builds the root reducer; each key is a "slice" of state.
// 0 - STATE ends up shaped like: { auth: {...}, habits: {...}, actionLog: [...] }
const rootReducer = combineReducers({
  auth: authReducer,
  habits: habitsReducer,
  actionLog: actionLogReducer,
});

// Restore a saved session, but only if its token hasn't expired yet.
const STORAGE_KEY = 'habit-hero-auth';
function loadAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.token && !isTokenExpired(saved.token)) {
      return { auth: { ...initialAuthState, token: saved.token, user: saved.user } };
    }
  } catch {
    /* ignore bad data */
  }
  return undefined;
}

// Supports the Redux DevTools browser extension if installed.
const composeEnhancers = (typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) || compose;

const store = createStore(rootReducer, loadAuth(), composeEnhancers(applyMiddleware(thunk)));

// 5 - SUBSCRIBE
// This listener runs after every dispatched action. We use it to keep
// the JWT in localStorage, so a page refresh doesn't log you out.
let lastToken = store.getState().auth.token;
store.subscribe(() => {
  const { token, user } = store.getState().auth;
  if (token === lastToken) return; // only write when the token changed
  lastToken = token;
  if (token) localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
  else localStorage.removeItem(STORAGE_KEY);
  console.log('[store.subscribe] token changed:', token ? 'saved to localStorage' : 'removed');
});

export default store;
