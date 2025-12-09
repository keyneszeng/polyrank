'use client'

import { Navbar } from './Navbar'
import { Box } from '@mui/material'

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Box component="main" sx={{ py: 4, px: { xs: 2, md: 4 } }}>
        {children}
      </Box>
    </Box>
  )
}

