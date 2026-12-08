export default function Page({ title, description, children }) {
  return (
    <section className="page">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </section>
  )
}
