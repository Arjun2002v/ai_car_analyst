// The AI is prompted to answer with 4 loose sections (observation, cause,
// fix, urgency) but a local vision model doesn't always format perfectly.
// This parser is intentionally lenient: it looks for the section keywords
// anywhere in the text and falls back to showing the raw response untouched
// if it can't confidently find structure.

const SECTION_MARKERS = [
  { key: 'observation', label: 'What the AI sees', pattern: /what you see/i },
  { key: 'cause', label: 'Likely cause', pattern: /likely cause/i },
  { key: 'fix', label: 'Recommended fix', pattern: /recommended fix|next steps/i },
  { key: 'urgency', label: 'Urgency Level', pattern: /urgency level|urgency:/i },
]

function cleanChunk(chunk) {
  return chunk
    .replace(/^[\s:*#-]+/, '')
    .replace(/\*\*/g, '')
    .replace(/^\d+\.\s*/, '')
    // The next section's list number ends up at the end of this chunk.
    .replace(/\s*\n\s*#*\s*\d+\.\s*$/, '')
    .trim()
}

export function extractUrgency(text) {
  const match = text.match(/\b(LOW|MEDIUM|HIGH)\b/i)
  return match ? match[1].toUpperCase() : null
}

export function parseDiagnosis(rawText) {
  const text = rawText || ''

  const found = SECTION_MARKERS.map((marker) => ({
    ...marker,
    index: text.search(marker.pattern),
  }))
    .filter((marker) => marker.index !== -1)
    .sort((a, b) => a.index - b.index)

  if (found.length < 2) {
    return { sections: [], urgency: extractUrgency(text), raw: text.trim() }
  }

  const sections = found
    .map((marker, i) => {
      const end = i + 1 < found.length ? found[i + 1].index : text.length
      const chunk = cleanChunk(text.slice(marker.index, end).replace(marker.pattern, ''))
      return { key: marker.key, label: marker.label, content: chunk }
    })
    .filter((section) => section.key !== 'urgency' && section.content.length > 0)

  const urgencyMarker = found.find((marker) => marker.key === 'urgency')
  const urgencyText = urgencyMarker
    ? text.slice(urgencyMarker.index, text.length)
    : text
  const urgency = extractUrgency(urgencyText)

  return { sections, urgency, raw: text.trim() }
}
