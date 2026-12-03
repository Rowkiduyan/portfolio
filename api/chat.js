
export default async function handler(req, res) {

    const question =  req.body.question
    const answer = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "liquid/lfm-3-1.7b:free",
      messages: [
        { role: "user", content: question },
      ],
    }),
  })
  const data = await answer.json();
  const reply = data.choices[0].message.content
  res.status(200).json({ reply: reply})
}
