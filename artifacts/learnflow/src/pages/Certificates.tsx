import React from 'react';
import { Box, Typography, Grid, Paper, CircularProgress, Alert } from '@mui/material';
import { useQuery } from '@apollo/client';
import { MY_CERTIFICATES_QUERY } from '../graphql/operations';
import { WorkspacePremium, EmojiEvents } from '@mui/icons-material';

const Certificates: React.FC = () => {
  const { data, loading, error } = useQuery(MY_CERTIFICATES_QUERY);

  if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error.message}</Alert>;

  const certificates = data?.myCertificates || [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>My Certificates</Typography>
        <Typography color="text.secondary">Records of your completed achievements.</Typography>
      </Box>

      {certificates.length === 0 ? (
        <Paper sx={{ p: 8, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <EmojiEvents sx={{ fontSize: 80, color: 'text.disabled', mb: 3 }} />
          <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>No certificates yet</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 400 }}>
            Complete courses to earn certificates and showcase your skills.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={4}>
          {certificates.map((cert: any) => (
            <Grid item xs={12} md={6} key={cert.id}>
              <Paper 
                sx={{ 
                  p: 4, 
                  border: '8px solid', 
                  borderColor: 'primary.main',
                  borderRadius: 4,
                  position: 'relative',
                  overflow: 'hidden',
                  textAlign: 'center',
                  background: 'linear-gradient(to bottom right, #ffffff, #f8fafc)',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)'
                }}
              >
                {/* Decorative background elements */}
                <Box sx={{ position: 'absolute', top: -50, left: -50, width: 150, height: 150, borderRadius: '50%', border: '2px solid rgba(79, 70, 229, 0.1)' }} />
                <Box sx={{ position: 'absolute', bottom: -50, right: -50, width: 200, height: 200, borderRadius: '50%', border: '2px solid rgba(79, 70, 229, 0.1)' }} />
                
                <WorkspacePremium sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                
                <Typography variant="overline" sx={{ letterSpacing: 2, color: 'text.secondary', fontWeight: 600 }}>
                  Certificate of Completion
                </Typography>
                
                <Typography variant="h5" sx={{ fontWeight: 800, mt: 2, mb: 4, fontFamily: 'Georgia, serif' }}>
                  {cert.course.title}
                </Typography>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 6, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Box sx={{ textAlign: 'left' }}>
                    <Typography variant="caption" color="text.secondary" display="block">Issue Date</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{new Date(cert.issuedAt).toLocaleDateString()}</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" color="text.secondary" display="block">Certificate ID</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>{cert.certificateNumber}</Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Certificates;
