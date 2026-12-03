import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <section className="content-page">
      <h1>Welcome</h1>
      <p>Find products for everyday life in our online store.</p>
      <Link to="/products">Browse products</Link>
    </section>
  )
}
