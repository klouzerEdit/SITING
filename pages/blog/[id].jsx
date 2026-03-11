import { useRouter } from 'next/router'
import { BlogArticlePage } from '../../src/pages/BlogArticlePage'

export default function BlogPage() {
  const router = useRouter()
  const { id } = router.query

  if (!id) return null
  return <BlogArticlePage id={id} />
}
