import { useRouter } from 'next/router'
import { CurationArticlePage } from '../../src/pages/CurationArticlePage'

export default function CurationArticleRoute() {
  const router = useRouter()
  const { id } = router.query

  if (!id) return null
  return <CurationArticlePage id={id} />
}
