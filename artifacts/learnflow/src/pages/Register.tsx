import React, { useState } from 'react';
import { Box, Container, TextField, Button, Typography, Paper, Alert, Grid } from '@mui/material';
import { School } from '@mui/icons-material';
import { useMutation } from '@apollo/client';
import { REGISTER_MUTATION } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';
import { useLocation, Link } from 'wouter';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    organizationSlug: ''
  });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const [registerMutation, { loading }] = useMutation(REGISTER_MUTATION, {
    onCompleted: (data) => {
      login(data.register.token, data.register.refreshToken, data.register.user);
      setLocation('/dashboard');
    },
    onError: (err) => {
      setError(err.message || 'Failed to register');
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    registerMutation({ variables: formData });
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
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
              Create an account
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 4 }}>
              Set up your organization and start building your learning platform.
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="First Name"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Last Name"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email address"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Company Slug"
                    name="organizationSlug"
                    required
                    helperText="e.g. your-company-name (used for your custom domain)"
                    value={formData.organizationSlug}
                    onChange={handleChange}
                  />
                </Grid>
              </Grid>

              <Button
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ py: 1.5, mt: 4, mb: 3 }}
              >
                {loading ? 'Creating account...' : 'Create account'}
              </Button>
            </form>

            <Typography variant="body2" align="center" color="text.secondary">
              Already have an account?{' '}
              <Link href="/login" asChild>
                <Typography component="span" color="primary" sx={{ cursor: 'pointer', fontWeight: 600 }}>
                  Sign in
                </Typography>
              </Link>
            </Typography>
          </Paper>
        </Container>
      </Box>

      {/* Right side - Visual */}
      <Box sx={{ flex: 1, display: { xs: 'none', md: 'flex' }, bgcolor: 'primary.dark', position: 'relative', overflow: 'hidden' }}>
        <Box
          sx={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%)',
          }}
        />
        <Box sx={{ p: 8, display: 'flex', flexDirection: 'column', justifyContent: 'center', zIndex: 1, color: 'white' }}>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-1px' }}>
            Transform how your organization learns.
          </Typography>
          <Typography variant="h5" sx={{ opacity: 0.8, fontWeight: 400, maxWidth: 500 }}>
            Join forward-thinking teams using LearnFlow to scale their internal training.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Register;
