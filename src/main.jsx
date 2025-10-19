import React from 'react'
import ReactDOM from 'react-dom/client'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase/config'
import { store } from './store/store'
import { setUser, setLoading } from './store/slices/authSlice'
import App from './App.jsx'


// Set up auth state listener
onAuthStateChanged(auth, (user) => {
  if (user) {
    store.dispatch(setUser({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName
    }))
  }
  store.dispatch(setLoading(false))
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)