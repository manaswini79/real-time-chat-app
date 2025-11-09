import React, { useState } from 'react'
import Login from './components/Login'
import ChatRoom from './components/ChatRoom'

export default function App(){
  const [user, setUser] = useState(null)
  return (
    <div>
      {!user ? <Login onLogin={(u) => setUser(u)} /> : <ChatRoom user={user} onLogout={() => setUser(null)} />}
    </div>
  )
}