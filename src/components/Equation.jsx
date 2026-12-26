import katex from 'katex'
import 'katex/dist/katex.min.css'

// `inline` is for a symbol in a table or sentence
export default function Equation({ latex, inline = false }) {
  const html = katex.renderToString(latex, { displayMode: !inline, throwOnError: false })
  if (inline) return <span dangerouslySetInnerHTML={{ __html: html }} />
  return <div className="overflow-x-auto overflow-y-hidden py-1 text-ink" dangerouslySetInnerHTML={{ __html: html }} />
}
