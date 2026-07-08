import React from 'react';
import { Box, Typography, Grid, Paper, CircularProgress, Alert, Button, LinearProgress } from '@mui/material';
import { useQuery } from '@apollo/client';
import { MY_COURSES_QUERY } from '../graphql/operations';
import { Link, useLocation } from 'wouter';
import { School, PlayArrow } from '@mui/icons-material';

const MyLearning: React.FC = () => {
  const { data, loading, error } = useQuery(MY_COURSES_QUERY);
  const [, setLocation] = useLocation();

  if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error.message}</Alert>;

  const enrolledCourses = data?.myCourses || [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>My Learning</Typography>
          <Typography color="text.secondary">Continue your learning journey.</Typography>
        </Box>
        <Button variant="outlined" onClick={() => setLocation('/courses')}>
          Browse Catalog
        </Button>
      </Box>

      {enrolledCourses.length === 0 ? (
        <Paper sx={{ p: 8, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <School sx={{ fontSize: 80, color: 'text.disabled', mb: 3 }} />
          <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>You're not enrolled in any courses yet</Typography>
          <Typography color="text.secondary" sx={{ mb: 4, maxWidth: 400 }}>
            Discover new skills and accelerate your career by exploring our course catalog.
          </Typography>
          <Button variant="contained" size="large" onClick={() => setLocation('/courses')}>
            Explore Courses
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={4}>
          {enrolledCourses.map((enrollment: any) => {
            const course = enrollment.course;
            return (
              <Grid item xs={12} md={6} lg={4} key={enrollment.id}>
                <Paper sx={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}>
                  <Box 
                    sx={{ 
                      height: 160, 
                      background: course.thumbnail ? `url(${course.thumbnail}) center/cover` : 'linear-gradient(135deg, #4F46E5 0%, #3B82F6 100%)',
                    }} 
                  />
                  <Box sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="caption" color="primary" sx={{ fontWeight: 600, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
                      {course.category}
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, lineHeight: 1.3 }}>
                      {course.title}
                    </Typography>
                    
                    <Box sx={{ mt: 'auto', mb: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">Progress</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{enrollment.progress}%</Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={enrollment.progress} 
                        sx={{ height: 8, borderRadius: 4, bgcolor: 'action.hover' }} 
                      />
                    </Box>

                    <Button 
                      fullWidth 
                      variant={enrollment.progress === 100 ? "outlined" : "contained"}
                      color={enrollment.progress === 100 ? "success" : "primary"}
                      endIcon={<PlayArrow />}
                      onClick={() => setLocation(`/course/${course.id}`)}
                    >
                      {enrollment.progress === 100 ? 'Review Course' : enrollment.progress > 0 ? 'Continue Learning' : 'Start Course'}
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default MyLearning;
