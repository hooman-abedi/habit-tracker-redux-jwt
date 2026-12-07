# 🦸 Habit Hero: a React Redux + JWT demo

A small, colorful habit tracker built to demonstrate two concepts:

- **React Redux**: all app state lives in one Redux store, using classic Redux (`createStore`, reducers, action types, `dispatch`, `subscribe`).
- **JWT (JSON Web Token)**: users log in, the Express server signs a token, and every request to the protected habit API must carry that token.

You can sign up or log in, add habits, tick them off each day, and keep a 🔥 streak going.
An **"Under the hood"** panel shows the JWT decoded, every Redux action as it is dispatched, and the current store state, so you can watch the concepts at work.

![Dashboard with the decoded JWT](screenshots/2-dashboard-jwt.png)

---

## Table of contents

1. [Tech stack](#tech-stack)
2. [Getting started](#getting-started)
3. [Project structure](#project-structure)
4. [Redux concepts in this app](#redux-concepts-in-this-app)
5. [JWT concepts in this app](#jwt-concepts-in-this-app)
6. [How a request flows](#how-a-request-flows)
7. [API reference](#api-reference)
8. [Screenshots](#screenshots)
9. [Security notes](#security-notes)

---

## Tech stack

| Part | Technology |
| --- | --- |
| Front end | React 18, Vite |
| State management | Redux 5 (classic API), React Redux 9, Redux Thunk 3 |
| Back end | Node.js, Express 4 |
| Auth | `jsonwebtoken` (HS256), `bcryptjs` for password hashing |
| Data | In-memory store (resets when the server restarts) |

## Getting started

You need **Node.js 18 or newer**.

```bash
# 1. Start the API (terminal 1)
cd server
npm install
npm start          # http://localhost:5050

# 2. Start the React app (terminal 2)
cd client
npm install
npm run dev        # http://localhost:5173
```

Open <http://localhost:5173> and log in with the demo account:

| Username | Password |
| --- | --- |
| `demo` | `habit123` |

Or click **Sign up** to create your own account. The Vite dev server forwards `/api` requests to the Express server, so no extra setup is needed.

> **Note for macOS users:** the API originally ran on port 5000, but on macOS port 5000 is taken by the AirPlay Receiver, which answered login requests with `403 Forbidden`. The server now runs on port **5050** (`server/index.js` and the proxy in `client/vite.config.js`).

Optional environment variables for the server:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5050` | API port |
| `JWT_SECRET` | `habit-hero-dev-secret-change-me` | Secret used to sign tokens |
| `JWT_EXPIRES_IN` | `1h` | Token lifetime (try `30s` to watch a session expire) |

## Project structure

```
habit-tracker-redux-jwt/
├── server/
│   ├── index.js              Express app and route mounting
│   ├── db.js                 In-memory users + habits, demo seed data
│   ├── middleware/auth.js    signToken() and the requireAuth JWT middleware
│   └── routes/
│       ├── auth.js           POST /register, POST /login (public)
│       └── habits.js         CRUD for habits (protected)
├── client/
│   └── src/
│       ├── main.jsx          <Provider store={store}>
│       ├── App.jsx
│       ├── api.js            fetch wrapper that adds "Authorization: Bearer <token>"
│       ├── store/
│       │   ├── index.js      createStore, combineReducers, middleware, subscribe
│       │   ├── actionTypes.js
│       │   ├── actions/      action creators + async thunks
│       │   └── reducers/     authReducer, habitsReducer, actionLogReducer
│       ├── components/       AuthForm, Header, StatsBar, HabitForm, HabitList, HabitCard, ReduxPanel
│       └── utils/            jwt.js (decode/expiry), dates.js (streaks)
└── screenshots/
```

## Redux concepts in this app

Redux keeps the whole app's state in one place and changes it in a predictable way:
**a component dispatches an action → reducers compute the new state → the store notifies subscribers → the UI re-renders.**

### 0. State

The state is a single plain JavaScript object. In this app it has three slices:

```js
{
  auth:      { token, user, loading, error },
  habits:    { items: [...], loading, error },
  actionLog: [ { type, at }, ... ]
}
```

Open the **State** tab in the app to see it live.

### 1. Store

The store holds the state and is the only place it can change. It is created once in [`client/src/store/index.js`](client/src/store/index.js):

```js
const rootReducer = combineReducers({ auth: authReducer, habits: habitsReducer, actionLog: actionLogReducer });
const store = createStore(rootReducer, loadAuth(), applyMiddleware(thunk));
```

`<Provider store={store}>` in `main.jsx` makes it available to every React component.

### 2. Reducer

A reducer is a **pure function** `(state, action) => newState`. It never mutates the old state and never calls an API. From [`authReducer.js`](client/src/store/reducers/authReducer.js):

```js
case AUTH_SUCCESS:
  return { ...state, loading: false, token: action.payload.token, user: action.payload.user };
case LOGOUT:
  return initialAuthState;
```

Several reducers can respond to the same action: `LOGOUT` clears both the token (`authReducer`) and the habit list (`habitsReducer`).

### 3. Action

An action is a plain object describing **what happened**, with a `type` and an optional `payload`. Types are constants in [`actionTypes.js`](client/src/store/actionTypes.js) and objects are built by action creators:

```js
export const authSuccess = (token, user) => ({ type: AUTH_SUCCESS, payload: { token, user } });
```

Async work (API calls) lives in **thunks**: functions that the `redux-thunk` middleware runs, and which dispatch plain actions before and after the request.

### 4. Dispatch

`dispatch(action)` is the only way to change state. Components get it from `useDispatch()`:

```js
const dispatch = useDispatch();
dispatch(toggleHabit(habit.id));   // in HabitCard.jsx
dispatch(logout());                // in Header.jsx
```

Open the **Actions** tab to see every dispatched action in order (e.g. `auth/request → auth/success → habits/loading → habits/loaded`).

### 5. Subscribe

`store.subscribe(listener)` runs a function after **every** state change. React Redux uses it internally so `useSelector` re-renders components. The app also subscribes directly to save the JWT to `localStorage`, so refreshing the page keeps you logged in:

```js
store.subscribe(() => {
  const { token, user } = store.getState().auth;
  if (token) localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
  else localStorage.removeItem(STORAGE_KEY);
});
```

Components read state with `useSelector`, which re-renders them only when the piece they selected changes:

```js
const habits = useSelector((state) => state.habits.items);
```

## JWT concepts in this app

A **JSON Web Token** is a compact, signed string that proves who you are without the server keeping a session. It has three base64url-encoded parts separated by dots:

```
header.payload.signature
```

| Part | Example content | Notes |
| --- | --- | --- |
| Header | `{ "alg": "HS256", "typ": "JWT" }` | Which algorithm signed it |
| Payload (claims) | `{ "sub": 1, "username": "demo", "iat": ..., "exp": ... }` | Readable by anyone, so **no secrets** here |
| Signature | `HMACSHA256(header + "." + payload, secret)` | Only the server knows the secret, so only it can create or check this |

The **JWT** tab in the app colors the three parts, decodes the header and payload, and counts down to expiry.

**In the code:**

- **Signing**: on login or register, [`middleware/auth.js`](server/middleware/auth.js) calls `jwt.sign({ sub, username, name }, JWT_SECRET, { expiresIn: '1h' })`. Passwords are checked against a bcrypt hash, never stored in plain text.
- **Storing**: the React app puts the token in Redux (`state.auth.token`) and `store.subscribe` copies it to `localStorage`.
- **Sending**: every habit request reads the token with `getState()` and sends `Authorization: Bearer <token>` ([`api.js`](client/src/api.js)).
- **Verifying**: the `requireAuth` middleware calls `jwt.verify()`, which checks the signature and the `exp` claim. If it passes, `req.user` holds the claims; otherwise the API answers **401**.
- **Authorizing**: habit routes only return habits where `habit.userId === req.user.sub`, so each user sees only their own.
- **Expiry**: when the API answers 401, the client dispatches `auth/sessionExpired`, which logs the user out with a message. On page load, an expired saved token is ignored.

## How a request flows

```
 User clicks ✓ on a habit
        │
        ▼
 dispatch(toggleHabit(id))                  ← 4. Dispatch (thunk)
        │   reads token via getState()
        ▼
 PATCH /api/habits/3/toggle
 Authorization: Bearer eyJhbGciOi...        ← JWT sent
        │
        ▼
 requireAuth → jwt.verify(token, secret)    ← JWT verified on the server
        │ valid                │ invalid / expired
        ▼                      ▼
 200 { updated habit }     401 { error }
        │                      │
        ▼                      ▼
 dispatch({ type: 'habits/updated' })      dispatch({ type: 'auth/sessionExpired' })   ← 3. Actions
        │                      │
        ▼                      ▼
 habitsReducer returns new state            authReducer clears the token              ← 2. Reducers
        │
        ▼
 store notifies subscribers                 ← 5. Subscribe
        │
        ▼
 useSelector re-renders HabitCard ✓, StatsBar updates
```

## API reference

| Method | Endpoint | Auth | Body | Response |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | – | `{ username, name?, password }` | `{ token, user }` |
| POST | `/api/auth/login` | – | `{ username, password }` | `{ token, user }` |
| GET | `/api/habits` | Bearer | – | `Habit[]` |
| POST | `/api/habits` | Bearer | `{ name, emoji?, color? }` | `Habit` |
| PATCH | `/api/habits/:id/toggle` | Bearer | `{ date: "YYYY-MM-DD" }` | `Habit` |
| DELETE | `/api/habits/:id` | Bearer | – | `{ id }` |

Try it without a token and you get `401 { "error": "No token provided" }`.

## Screenshots

**1. Login page.** No token yet, so the JWT tab is empty.

![Login](screenshots/1-login.png)

**2. Dashboard after logging in.** The JWT tab shows the token in three colored parts, with the header and payload decoded and an expiry countdown.

![Dashboard with decoded JWT](screenshots/2-dashboard-jwt.png)

**3. Dispatched actions.** Every Redux action in order: `auth/request → auth/success → habits/loading → habits/loaded`.

![Actions log](screenshots/3-actions-log.png)

**4. Redux state.** A live snapshot of the store's three slices: `auth`, `habits` and `actionLog`.

![Redux state](screenshots/4-redux-state.png)

**5. Sign up.** Registering a new account. The token has been cleared from state (`token: null`).

![Sign up](screenshots/5-signup.png)

**6. New user with their own token.** The new user gets a different token (`sub: 2`) and sees only their own habits (none yet), which shows the server filtering data by the user id in the JWT.

![New user](screenshots/6-new-user-own-token.png)

## Security notes

This is a learning project. Before using these ideas in production:

- Keep `JWT_SECRET` long, random and out of source control (use environment variables).
- `localStorage` is readable by any script on the page (XSS risk). Many production apps keep the token in an `httpOnly` cookie instead.
- Use short-lived access tokens with refresh tokens, and serve everything over HTTPS.
- Replace the in-memory data with a real database.

## License

MIT
