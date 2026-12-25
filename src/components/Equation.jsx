import katex from 'katex'
import 'katex/dist/katex.min.css'

export default function Equation({ latex }) {
  const html = katex.renderToString(latex, { displayMode: true, throwOnError: false })
  return <div className="overflow-x-auto overflow-y-hidden py-1 text-ink" dangerouslySetInnerHTML={{ __html: html }} />
}
