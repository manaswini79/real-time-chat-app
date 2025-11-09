import React from 'react'

export default function Message({ m, isMe }){
  const time = new Date(m.time).toLocaleTimeString()
  return (
    <div className={`message ${isMe ? 'me' : ''}`}>
      <div className="meta">{m.username} • {time}</div>
      <div>{m.text}</div>
    </div>
  )
}