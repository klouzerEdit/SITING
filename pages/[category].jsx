import { useRouter } from 'next/router'
import { CategoryPage } from '../src/pages/CategoryPage'

export default function CategoryRoute() {
  const router = useRouter()
  const { category } = router.query

  if (!category) return null
  return <CategoryPage category={category} />
}
