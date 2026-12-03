import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const productsUrl = 'https://fakestoreapi.com/products'

export default function Products({ productId }) {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(productId ? `${productsUrl}/${productId}` : productsUrl)
      .then((response) => setProducts(Array.isArray(response.data) ? response.data : [response.data]))
      .catch((requestError) => {
        console.error('Failed to load products:', requestError)
        setError('Could not load products.')
      })
      .finally(() => setLoading(false))
  }, [productId])

  return (
    <section className="products-page">
      {productId && (
        <Link className="back-link" to="/products">
          Back to products
        </Link>
      )}
      <h1>{productId ? `Product ${productId}` : 'Products'}</h1>
      {error && <p className="page-error" role="alert">{error}</p>}
      {loading && <p className="page-message" role="status">Loading products...</p>}
      {!loading && !error && products.length === 0 && <p className="page-message">No products found.</p>}
      <ul className={`products-list ${productId ? 'single-product' : ''}`}>
        {products.map((product) => (
          <li className="product-item" key={product.id}>
            {productId ? (
              <>
                <img src={product.image} alt={product.title} />
                <h2>{product.title}</h2>
                <p>{product.description}</p>
              </>
            ) : (
              <Link to={`/products/${product.id}`}>
                <img src={product.image} alt={product.title} />
                <h2>{product.title}</h2>
              </Link>
            )}
            <strong>${product.price.toFixed(2)}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}
