export default function Level3HelpPanel({ title = "Help", tips }) {
  const displayTips = tips?.length ? tips : ["Choose big story pieces first.", "Tap words to fill each sentence.", "Read your story before playback."]

  return (
    <section className="level3-help" aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {displayTips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </section>
  )
}
