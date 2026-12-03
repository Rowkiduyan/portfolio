import { useState } from "react"
import { findNotes } from "./search.js"
import { MonsterArt } from "./ContactMonster.jsx"

function bubbleClass(role) {
  if (role === "assistant") {
    return "monster-bubble assistant"
  }
  return "user"
}

export default function ChatBot() {
  const [text, setText] = useState("")
  const [messages, setMessages] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  function toggleChat() {
    setIsOpen(!isOpen)
  }

    async function send() {
    const question = text
    const withQuestion = [...messages, { role: "user", content: question }]
    setMessages(withQuestion)
    setText("")

    const notes = findNotes(question)

    const answer = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: question, notes: notes }),
    })
    const data = await answer.json()

    setMessages([...withQuestion, { role: "assistant", content: data.reply }])
  }

  return (
    <div className="sidekick">
      {isOpen && (
        <div className="chat">
          <h3 className="chat-title">Ask the monster about Charles.</h3>
          <div className="chat-messages">
            {messages.map((message, i) => (
              <p key={i} className={bubbleClass(message.role)}> {message.content}</p>
            ))}
          </div>
          <div className="chat-row">
            <input placeholder="Ask a question…" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn btn-primary btn-small" onClick={send}>Send</button>
          </div>
        </div>
      )}

      <button
        type="button"
        className="sidekick-button"
        aria-label="Chat with the monster about Charles"
        aria-expanded={isOpen}
        onClick={toggleChat}
      >
        <span className="sidekick-monster">
          <MonsterArt />
        </span>
        {!isOpen && <span className="monster-bubble sidekick-bubble">Ask me about Charles!</span>}
      </button>
    </div>
  )

  
}