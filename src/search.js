import { notes } from "./knowledge.js"

export function findNotes(question) {
    const words = question.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ");
    const bigWords = words.filter((word) => word.length > 3);
    
    function matches(note) {
        return bigWords.some((word) => note.toLowerCase().includes(word))
    }
    return notes.filter(matches)
}