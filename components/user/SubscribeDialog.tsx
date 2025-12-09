'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControlLabel,
  Checkbox,
  Typography,
  Box,
  Alert,
} from '@mui/material'
import toast from 'react-hot-toast'

interface SubscribeDialogProps {
  open: boolean
  onClose: () => void
  traderAddress: string
  traderName: string
  onSubscribe: () => void
}

export function SubscribeDialog({
  open,
  onClose,
  traderAddress,
  traderName,
  onSubscribe,
}: SubscribeDialogProps) {
  const [notifyEmail, setNotifyEmail] = useState(true)
  const [notifyPush, setNotifyPush] = useState(true)
  const [notifyWeb, setNotifyWeb] = useState(true)
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          traderAddress,
          notifyEmail,
          notifyPush,
          notifyWeb,
        }),
      })

      if (response.ok) {
        toast.success('订阅成功！')
        onSubscribe()
        onClose()
      } else {
        const data = await response.json()
        toast.error(data.error || '订阅失败')
      }
    } catch (error) {
      console.error('Failed to subscribe:', error)
      toast.error('订阅失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>订阅 {traderName}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          订阅后，当该交易者下新订单时，您将收到实时提醒。
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <FormControlLabel
            control={
              <Checkbox checked={notifyWeb} onChange={(e) => setNotifyWeb(e.target.checked)} />
            }
            label="Web 通知"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
              />
            }
            label="Email 通知"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={notifyPush}
                onChange={(e) => setNotifyPush(e.target.checked)}
              />
            }
            label="Push 通知"
          />
        </Box>

        <Alert severity="info" sx={{ mt: 2 }}>
          免费用户最多可订阅 3 个交易者。升级到高级版可享受无限订阅。
        </Alert>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>取消</Button>
        <Button onClick={handleSubscribe} variant="contained" disabled={loading}>
          {loading ? '订阅中...' : '确认订阅'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

