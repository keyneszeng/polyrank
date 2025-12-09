import { MainLayout } from '@/components/layout/MainLayout'
import { SearchComponent } from '@/components/search/SearchComponent'
import { Container, Typography, Box } from '@mui/material'

export default function SearchPage() {
  return (
    <MainLayout>
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
            搜索交易者
          </Typography>
          <Typography variant="body2" color="text.secondary">
            按用户名、地址或市场类别搜索
          </Typography>
        </Box>

        <SearchComponent />
      </Container>
    </MainLayout>
  )
}

