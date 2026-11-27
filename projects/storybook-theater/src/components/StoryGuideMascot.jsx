import './ChoiceScreen.css'

export default function StoryGuideMascot({
  label = 'Story Guide',
  className = '',
  bubble = null,
  ...rest
}) {
  const classes = ['choice-guide', 'choice-guide--idle', 'choice-guide--ready', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} role="img" aria-label={label} {...rest}>
      {bubble && <div className="choice-guide__bubble">{bubble}</div>}
      <div className="choice-guide__puppet" style={{ '--guide-look': 0, '--guide-look-x': 0, '--guide-look-y': 0 }}>
        <span className="choice-guide__monster-fur" aria-hidden="true" />
        <span className="choice-guide__monster-horn choice-guide__monster-horn--left" aria-hidden="true" />
        <span className="choice-guide__monster-horn choice-guide__monster-horn--right" aria-hidden="true" />
        <span className="choice-guide__monster-feet" aria-hidden="true" />
        <span className="choice-guide__monster-arm choice-guide__monster-arm--left" aria-hidden="true" />
        <span className="choice-guide__monster-arm choice-guide__monster-arm--right" aria-hidden="true" />
        <span className="choice-guide__monster-eye choice-guide__monster-eye--left" aria-hidden="true" />
        <span className="choice-guide__monster-eye choice-guide__monster-eye--right" aria-hidden="true" />
        <span className="choice-guide__monster-nose" aria-hidden="true" />
        <span className="choice-guide__monster-mouth" aria-hidden="true" />
        <span className="choice-guide__monster-belly" aria-hidden="true">★</span>
      </div>
    </div>
  )
}

export { StoryGuideMascot }
