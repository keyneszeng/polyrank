import { MainLayout } from '@/components/layout/MainLayout'
import { SignInForm } from '@/components/auth/SignInForm'
import { Container, Paper, Typography, Box } from '@mui/material'

export default function SignInPage() {
  return (
    <MainLayout>
      <Container maxWidth="sm">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <Paper sx={{ p: 4, width: '100%' }}>
            <Typography variant="h4" component="h1" gutterBottom fontWeight={700} textAlign="center">
              登录
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 3 }}>
              使用 Email 或 Wallet Connect 登录
            </Typography>
            <SignInForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  )
}

