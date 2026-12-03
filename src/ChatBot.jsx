import { useState } from "react"
import { findNotes } from "./search.js"

export default function ChatBot() {
  const [text, setText] = useState("")
  const [messages, setMessages] = useState([])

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
    <div>
      {messages.map((message, i) => (
        <p key={i}>{message.role}: {message.content}</p>
      ))}
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={send}>Send</button>
    </div>
  )
}