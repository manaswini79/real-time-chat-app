import React, { useState } from 'react'

const rooms = ['General', 'Sports', 'Tech', 'Movies']

export default function Login({ onLogin }){
  const [username, setUsername] = useState('')
  const [room, setRoom] = useState(rooms[0])

  function submit(e){
    e.preventDefault()
    if (!username.trim()) return alert('Enter a display name')
    onLogin({ username: username.trim(), room })
  }

  return (
    <div className="login card">
      <h2>Join Chat</h2>
      <form onSubmit={submit}>
        <input placeholder="Your name" value={username} onChange={e=>setUsername(e.target.value)} />
        <select value={room} onChange={e=>setRoom(e.target.value)} style={{padding:'8px',borderRadius:8}}>
          {rooms.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <div style={{display:'flex',gap:8}}>
          <button type="submit">Enter</button>
        </div>
      </form>
      <p style={{color:'var(--muted)',marginTop:10}}>Pick a room or join General to chat with everyone.</p>
    </div>
  )
}