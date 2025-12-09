import { MainLayout } from '@/components/layout/MainLayout'
import { SubscriptionsList } from '@/components/subscriptions/SubscriptionsList'
import { Container, Typography, Box } from '@mui/material'

export default function SubscriptionsPage() {
  return (
    <MainLayout>
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
            我的订阅
          </Typography>
          <Typography variant="body2" color="text.secondary">
            管理您订阅的交易者，接收实时订单提醒
          </Typography>
        </Box>

        <SubscriptionsList />
      </Container>
    </MainLayout>
  )
}

