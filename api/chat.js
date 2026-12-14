import { findNotes } from "../src/search.js"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const perMinute = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "chat-minute",
})

const perDay = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(30, "1 d"),
  prefix: "chat-day",
})

// NEW: one shared counter for ALL visitors together (25 questions a day)
const perAll = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(25, "1 d"),
  prefix: "chat-all",
})

export default async function handler(req, res) {
  if(req.method !== "POST"){
    return res.status(405).json({ error: "Use POST"})
  }

  if (!req.headers["content-type"]?.startsWith("application/json")) {
    return res.status(415).json({ error: "Send JSON" })
  }
  const question = req.body?.question

  if (typeof question !== "string") {
    return res.status(400).json({ error: "Question must be text" })
  }
  if (!question.trim()) {
    return res.status(400).json({ error: "Question is empty" })
  }
  if (question.length > 500) {
    return res.status(400).json({ error: "Question is too long" })
  }

  try {
    const ip = req.headers["x-forwarded-for"] || "unknown"

    // check the minute first, and stop right away if it says no
    const minute = await perMinute.limit(ip)
    console.log("rate minute", ip, minute.remaining)
    if (minute.success === false || minute.reason === "timeout") {
      return res.status(429).json({ error: "Too many questions, try again later" })
    }

    // only reach the daily counter if the minute said yes
    const day = await perDay.limit(ip)
    console.log("rate day", ip, day.remaining)
    if (day.success === false || day.reason === "timeout") {
      return res.status(429).json({ error: "Too many questions, try again later" })
    }

    // NEW: the shared page. Same key "all" for everyone, so changing addresses can't escape it
    const all = await perAll.limit("all")
    console.log("rate all", all.remaining)
    if (all.success === false || all.reason === "timeout") {
      return res.status(429).json({ error: "The monster is resting for today, try again tomorrow" })
    }
  }
  catch (error) {
    console.log("Rate limit failed:", error)
    return res.status(429).json({ error: "Too many questions, try again later" })
  }
  const notes = findNotes(question)                                   // the server searches its own notes

  const instructions = `You are a helpful assistant on Charles Roque's portfolio website.
  Answer questions about Charles using ONLY the notes below.
  If the notes don't have the answer, say: "That question is out of my knowledge. You can email Charles at charlesroque0114@gmail.com."
  Keep answers short and friendly. Talk about Charles directly, as if you know him. Never mention "notes". Only list things that are in the notes. Never add guesses or extra items.

  Notes:
  ${notes.join("\n")}`                                             // NEW: the briefing
  try{
    const answer = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "liquid/lfm-3-1.7b:free",
      messages: [
        { role: "system", content: instructions },              // NEW: the briefing goes first
        { role: "user", content: question },
      ],
    }),
  })

  const data = await answer.json()
  console.log("OpenRouter said:", answer.status, JSON.stringify(data))
  const reply = data.choices[0].message.content

   
  res.status(200).json({ reply: reply })
  }

  catch (error){
      console.log("OpenRouter failed:", error)
      res.status(500).json({ error: "AI service is busy" })
  }
  
}