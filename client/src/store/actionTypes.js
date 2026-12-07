// 3 - ACTION TYPES
// An action is a plain object that describes "what happened": { type, payload }.
// Keeping the type strings as constants avoids typos between actions and reducers.

// auth
export const AUTH_REQUEST = 'auth/request';
export const AUTH_SUCCESS = 'auth/success';
export const AUTH_FAILURE = 'auth/failure';
export const LOGOUT = 'auth/logout';
export const SESSION_EXPIRED = 'auth/sessionExpired';

// habits
export const HABITS_LOADING = 'habits/loading';
export const HABITS_LOADED = 'habits/loaded';
export const HABITS_ERROR = 'habits/error';
export const HABIT_ADDED = 'habits/added';
export const HABIT_UPDATED = 'habits/updated';
export const HABIT_DELETED = 'habits/deleted';
