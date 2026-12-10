import { notes } from "./knowledge.js"

const fillerWords = ["tell", "about", "what", "charles", "have", "with", "your", "know", "does"]


function trimPlural(word) {
  if (word.endsWith("s")) {
    return word.slice(0, -1)
  }
  return word
}

export function findNotes(question) {
    const words = question.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ");
    const bigWords = words.filter((word) => word.length > 3);
    const usefulWords = bigWords.filter((word) => !fillerWords.includes(word))
    if (usefulWords.length === 0) {
      return notes.filter((note) => note.startsWith("About:"))
    }
    const shortWords = usefulWords.map(trimPlural)
    function matches(note) {
        return shortWords.some((word) => note.toLowerCase().replace(/[^a-z0-9 ]/g, "").includes(word))
    }
    return notes.filter(matches)
}