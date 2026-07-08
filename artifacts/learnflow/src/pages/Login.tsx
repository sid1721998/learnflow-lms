import React, { useState } from 'react';
import { Box, Container, TextField, Button, Typography, Paper, Alert } from '@mui/material';
import { School } from '@mui/icons-material';
import { useMutation } from '@apollo/client';
import { LOGIN_MUTATION } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';
import { useLocation, Link } from 'wouter';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const [loginMutation, { loading }] = useMutation(LOGIN_MUTATION, {
    onCompleted: (data) => {
      login(data.login.token, data.login.refreshToken, data.login.user);
      setLocation(data.login.user.role === 'STUDENT' ? '/my-learning' : '/dashboard');
    },
    onError: (err) => {
      setError(err.message || 'Failed to login');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    loginMutation({ variables: { email, password } });
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      {/* Left side - Form */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', p: 4, bgcolor: 'background.default' }}>
        <Container maxWidth="sm">
          <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <School sx={{ color: 'white', fontSize: 24 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: '-0.5px' }}>
              LearnFlow
            </Typography>
          </Box>

          <Paper elevation={0} sx={{ p: 5, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              Welcome back
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 4 }}>
              Sign in to continue your learning journey.
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Email address"
                variant="outlined"
                margin="normal"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Password"
                variant="outlined"
                margin="normal"
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                sx={{ mb: 3 }}
              />
              <Button
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ py: 1.5, mb: 3 }}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            <Typography variant="body2" align="center" color="text.secondary">
              Don't have an account?{' '}
              <Link href="/register" asChild>
                <Typography component="span" color="primary" sx={{ cursor: 'pointer', fontWeight: 600 }}>
                  Create one now
                </Typography>
              </Link>
            </Typography>
          </Paper>
        </Container>
      </Box>

      {/* Right side - Visual */}
      <Box sx={{ flex: 1, display: { xs: 'none', md: 'flex' }, bgcolor: 'primary.main', position: 'relative', overflow: 'hidden' }}>
        <Box
          sx={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)',
          }}
        />
        <Box sx={{ p: 8, display: 'flex', flexDirection: 'column', justifyContent: 'center', zIndex: 1, color: 'white' }}>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-1px' }}>
            Build a culture of continuous learning.
          </Typography>
          <Typography variant="h5" sx={{ opacity: 0.8, fontWeight: 400, maxWidth: 500 }}>
            Empower your team with world-class courses, seamless tracking, and powerful insights.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;
