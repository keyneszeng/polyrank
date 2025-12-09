'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  TextField,
  Button,
  Box,
  Divider,
  Typography,
  Alert,
} from '@mui/material'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import toast from 'react-hot-toast'

export function SignInForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await signIn('email', {
        email,
        redirect: false,
      })

      if (result?.error) {
        toast.error('登录失败，请检查您的邮箱')
      } else {
        toast.success('请检查您的邮箱以完成登录')
      }
    } catch (error) {
      console.error('Sign in error:', error)
      toast.error('登录失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box>
      <form onSubmit={handleEmailSignIn}>
        <TextField
          fullWidth
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          sx={{ mb: 2 }}
        />
        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={loading}
          sx={{ mb: 3 }}
        >
          {loading ? '发送中...' : '使用 Email 登录'}
        </Button>
      </form>

      <Divider sx={{ my: 3 }}>
        <Typography variant="body2" color="text.secondary">
          或
        </Typography>
      </Divider>

      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
        <ConnectButton />
      </Box>

      <Alert severity="info" sx={{ mt: 2 }}>
        登录后可以订阅交易者并接收实时提醒
      </Alert>
    </Box>
  )
}

