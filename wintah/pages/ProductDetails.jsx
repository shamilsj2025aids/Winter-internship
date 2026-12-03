import { useParams } from 'react-router-dom'
import Products from './Products.jsx'

export default function ProductDetails() {
  const { id: productId } = useParams()

  return <Products productId={productId} />
}
