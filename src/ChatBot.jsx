import { useState, useEffect, useRef } from "react"
import { MonsterArt } from "./ContactMonster.jsx"
import ReactMarkdown from "react-markdown"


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
  const [isLoading, setIsLoading] = useState(false)
  const boxRef = useRef(null)

  useEffect(() => {
    if (!boxRef.current) {
      return
    }
    boxRef.current.scrollTop = boxRef.current.scrollHeight
  }, [messages, isLoading, isOpen])

  function toggleChat() {
    setIsOpen(!isOpen)
  }

  async function send(e) {
    e.preventDefault()
    const question = text
    const newQuest = question.trim()
    if (!newQuest) {
      return
    }

    const withQuestion = [...messages, { role: "user", content: question }]
    setMessages(withQuestion)
    setText("")

    setIsLoading(true)

    try {
      const answer = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question }),
      })

      // CHANGED: show the server's own message for sender mistakes (4xx),
      // and the friendly line for server problems (5xx)
      if (!answer.ok) {
        const problem = await answer.json()
        const message = answer.status < 500 ? problem.error : "The monster's tired, try again later!"
        setMessages([...withQuestion, { role: "assistant", content: message }])
      } else {
        const data = await answer.json()
        setMessages([...withQuestion, { role: "assistant", content: data.reply }])
      }
    } catch {
      setMessages([...withQuestion, { role: "assistant", content: "The monster's tired, try again later!" }])
    }

    setIsLoading(false)
  }

  return (
    <div className="sidekick">
      {isOpen && (
        <div className="chat">
          <h3 className="chat-title">Ask the monster about Charles.</h3>
          <div className="chat-messages" ref={boxRef} >
            {messages.map((message, i) => (
              <div key={i} className={bubbleClass(message.role)}><ReactMarkdown>{message.content}</ReactMarkdown></div>
            ))}
            {isLoading && <p className="monster-bubble assistant">typing…</p>}
          </div>
          <form className="chat-row" onSubmit={send}>
            <input placeholder="Ask a question…" value={text} onChange={(e) => setText(e.target.value)} />
            <button type="submit" className="btn btn-primary btn-small" disabled={isLoading}>Send</button>
          </form>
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