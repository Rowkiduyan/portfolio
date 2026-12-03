import { notes } from "./knowledge.js"

function trimPlural(word) {
  if (word.endsWith("s")) {
    return word.slice(0, -1)
  }
  return word
}

export function findNotes(question) {
    const words = question.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ");
    const bigWords = words.filter((word) => word.length > 3);
    const shortWords = bigWords.map(trimPlural)
    function matches(note) {
        return shortWords.some((word) => note.toLowerCase().includes(word))
    }
    return notes.filter(matches)
}