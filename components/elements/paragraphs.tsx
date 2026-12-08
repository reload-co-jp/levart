import { FC } from "react"

/** Plain text with blank-line separated paragraphs. No markup is interpreted. */
export const Paragraphs: FC<{ text: string; className?: string }> = ({
  text,
  className,
}) => (
  <div className={className}>
    {text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p, i) => (
        <p key={i}>{p}</p>
      ))}
  </div>
)
