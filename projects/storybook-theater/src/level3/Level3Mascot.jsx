import "./Level3Mascot.css"

const SIZE_CLASS = {
  sm: "",
  md: "level3-mascot--md",
  lg: "level3-mascot--lg",
  xl: "level3-mascot--xl",
}

export default function Level3Mascot({
  label = "Story Guide",
  mood = "ready",
  size = "sm",
  className = "",
  ...rest
}) {
  const sizeClass = SIZE_CLASS[size] || ""
  const classes = ["level3-mascot", `level3-mascot--${mood}`, sizeClass, className]
    .filter(Boolean)
    .join(" ")
  return (
    <div className={classes} aria-label={label} role="img" {...rest}>
      <span className="level3-mascot__face">
        <span className="level3-mascot__eye level3-mascot__eye--left" />
        <span className="level3-mascot__eye level3-mascot__eye--right" />
        <span className="level3-mascot__mouth" />
      </span>
      <span className="level3-mascot__spark level3-mascot__spark--one" />
      <span className="level3-mascot__spark level3-mascot__spark--two" />
      <span className="level3-mascot__spark level3-mascot__spark--three" />
    </div>
  )
}

export { Level3Mascot }
