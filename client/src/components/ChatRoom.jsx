import React, { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import Message from './Message'

const SERVER = import.meta.env.VITE_SERVER || 'http://localhost:5000'

export default function ChatRoom({ user, onLogout }){
  const [socket, setSocket] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [users, setUsers] = useState([])
  const [typingUsers, setTypingUsers] = useState({})
  const messagesRef = useRef(null)
  const typingTimeout = useRef(null)

  useEffect(()=>{
    const s = io(SERVER)
    setSocket(s)

    s.on('connect', ()=>{
      s.emit('join_room', { username: user.username, room: user.room })
    })

    s.on('room_history', (history) => {
      setMessages(history)
      scrollToBottom()
    })

    s.on('message', (msg) => {
      setMessages(prev => [...prev, msg])
      scrollToBottom()
    })

    s.on('user_list', (list) => setUsers(list))

    s.on('typing', ({ username, typing }) => {
      setTypingUsers(prev => {
        const copy = { ...prev }
        if (typing) copy[username] = true
        else delete copy[username]
        return copy
      })
    })

    return () => {
      if (s.connected) s.emit('leave_room', { room: user.room, username: user.username })
      s.disconnect()
    }
  }, [])

  function scrollToBottom(){
    setTimeout(()=>{
      if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }, 50)
  }

  function send(){
    if (!input.trim()) return
    const msg = { text: input.trim(), room: user.room, username: user.username }
    socket.emit('send_message', msg)
    setInput('')
    socket.emit('typing', { room: user.room, username: user.username, typing: false })
  }

  function handleInput(e){
    setInput(e.target.value)
    socket.emit('typing', { room: user.room, username: user.username, typing: true })
    if (typingTimeout.current) clearTimeout(typingTimeout.current)
    typingTimeout.current = setTimeout(()=>{
      socket.emit('typing', { room: user.room, username: user.username, typing: false })
    }, 900)
  }

  return (
    <div className="container">
      <div className="left card">
        <div className="header">
          <h3>{user.room}</h3>
          <button onClick={()=>{ if (socket) socket.emit('leave_room',{room:user.room, username:user.username}); onLogout() }}>Logout</button>
        </div>
        <div className="users">
          <strong>Active:</strong>
          <ul>
            {users.map(u => <li key={u}>{u}</li>)}
          </ul>
        </div>
        <div style={{marginTop:12}}>
          <strong>Rooms</strong>
          <div className="room-list">
            {/* Simple static list — switching rooms would require rejoin logic. */}
            <button className={user.room==='General'? 'active':''}>General</button>
            <button className={user.room==='Sports'? 'active':''}>Sports</button>
            <button className={user.room==='Tech'? 'active':''}>Tech</button>
            <button className={user.room==='Movies'? 'active':''}>Movies</button>
          </div>
        </div>
      </div>

      <div className="right card">
        <div className="header">
          <h2>Chat</h2>
          <div style={{color:'var(--muted)'}}>{users.length} online</div>
        </div>

        <div ref={messagesRef} className="messages">
          {messages.map((m, idx) => (
            <Message key={idx} m={m} isMe={m.username === user.username} />
          ))}
        </div>

        <div className="typing">
          {Object.keys(typingUsers).filter(n=>n!==user.username).length > 0 && (
            <div>{Object.keys(typingUsers).filter(n=>n!==user.username).join(', ')} typing...</div>
          )}
        </div>

        <div className="input-row">
          <textarea rows={2} value={input} onChange={handleInput} placeholder="Type a message..." />
          <button className="send" onClick={send}>Send</button>
        </div>
      </div>
    </div>
  )
}