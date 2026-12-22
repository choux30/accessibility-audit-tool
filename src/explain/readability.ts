import { templates } from './templates'
// Rough Flesch-Kincaid check, treating each template sentence as one sentence.
for (const [key, t] of Object.entries(templates)) {
  const words = (t.what + ' ' + t.who).toLowerCase().match(/[a-z]+/g) ?? []
  const syllables = words.reduce(
    (n, w) => n + Math.max(1, w.replace(/e$/, '').match(/[aeiouy]+/g)?.length ?? 0),
    0,
  )
  const grade = (0.39 * words.length) / 2 + (11.8 * syllables) / words.length - 15.59
  if (grade > 8)
    console.warn(
      'Review wording of ' +
        key +
        ' (estimated grade ' +
        grade.toFixed(1) +
        '). Code words can skew this estimate.',
    )
}
