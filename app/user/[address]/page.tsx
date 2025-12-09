import { MainLayout } from '@/components/layout/MainLayout'
import { UserProfile } from '@/components/user/UserProfile'
import { Container } from '@mui/material'
import { Suspense } from 'react'

export default function UserPage({ params }: { params: { address: string } }) {
  const address = decodeURIComponent(params.address)

  return (
    <MainLayout>
      <Container maxWidth="xl">
        <Suspense fallback={<div>加载中...</div>}>
          <UserProfile address={address} />
        </Suspense>
      </Container>
    </MainLayout>
  )
}

