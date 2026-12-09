export default function Page({ title, description, children, className }) {
  return (
    <section className={className ? `page ${className}` : 'page'}>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </section>
  )
}
