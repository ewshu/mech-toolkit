// Section heading with the dotted rule under it
export default function Section({ title, as: Heading = 'h2', children }) {
  return (
    <section className="py-2 mb-6 sm:mb-8">
      <Heading className="section-heading">{title}</Heading>
      <div className="border-t border-dotted border-rule" />
      {children}
    </section>
  )
}
