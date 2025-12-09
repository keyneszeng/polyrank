'use client'

import { useState } from 'react'
import { Button, Menu, MenuItem, CircularProgress } from '@mui/material'
import { Download as DownloadIcon, PictureAsPdf, TableChart } from '@mui/icons-material'

type Timeframe = 'daily' | 'weekly' | 'monthly' | 'all'
type Metric = 'pnl' | 'winrate'

export function ExportButton({
  timeframe,
  metric,
}: {
  timeframe: Timeframe
  metric: Metric
}) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [loading, setLoading] = useState(false)

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleExport = async (format: 'csv' | 'pdf') => {
    setLoading(true)
    try {
      const url = `/api/export/${format}?timeframe=${timeframe}&metric=${metric}`
      const response = await fetch(url)
      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `polyrank-${timeframe}-${metric}.${format}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setLoading(false)
      handleClose()
    }
  }

  return (
    <>
      <Button
        variant="outlined"
        startIcon={loading ? <CircularProgress size={16} /> : <DownloadIcon />}
        onClick={handleClick}
        disabled={loading}
      >
        导出
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
        <MenuItem onClick={() => handleExport('csv')}>
          <TableChart sx={{ mr: 1 }} fontSize="small" />
          CSV 格式
        </MenuItem>
        <MenuItem onClick={() => handleExport('pdf')}>
          <PictureAsPdf sx={{ mr: 1 }} fontSize="small" />
          PDF 格式
        </MenuItem>
      </Menu>
    </>
  )
}

