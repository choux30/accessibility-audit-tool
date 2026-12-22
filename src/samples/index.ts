const files = import.meta.glob('./*.html', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>
const groups: Record<string, string[]> = {
  broken: [
    'Cedar Library',
    'River Market',
    'Trail notes',
    'City services',
    'Class calendar',
    'Station alerts',
  ],
  fixed: ['Cedar Library', 'River Market', 'Trail notes'],
  'near-miss': ['Seaside garden', 'Neighborhood news', 'Museum hours'],
}
export const samples = Object.entries(groups).flatMap(([kind, titles]) =>
  titles.map((title, i) => {
    const id = kind + '-' + (i + 1)
    return {
      id,
      label: title + ' · ' + (kind === 'broken' ? 'Broken' : kind === 'fixed' ? 'Fixed' : 'Near miss'),
      html: files['./' + id + '.html'],
    }
  }),
)
