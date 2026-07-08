import React from 'react';
import { Box, Typography, Button, Paper, CircularProgress, Alert, List, ListItem, ListItemText, ListItemIcon, Divider, Chip, Grid } from '@mui/material';
import { useQuery, useMutation } from '@apollo/client';
import { COURSE_QUERY, ENROLL_COURSE_MUTATION } from '../graphql/operations';
import { useRoute, useLocation } from 'wouter';
import { PlayCircle, CheckCircle, Lock, AccessTime, People, TrendingUp } from '@mui/icons-material';

const CourseDetail: React.FC = () => {
  const [, params] = useRoute('/course/:id');
  const id = params?.id;
  const [, setLocation] = useLocation();

  const { data, loading, error, refetch } = useQuery(COURSE_QUERY, { variables: { id }, skip: !id });
  const [enrollCourse, { loading: enrolling }] = useMutation(ENROLL_COURSE_MUTATION, {
    onCompleted: () => refetch()
  });

  if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (error || !data?.course) return <Alert severity="error">Course not found</Alert>;

  const course = data.course;
  const lessons = [...(course.lessons || [])].sort((a, b) => a.position - b.position);

  const handleEnroll = () => {
    enrollCourse({ variables: { courseId: course.id } });
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      {/* Hero Section */}
      <Paper 
        sx={{ 
          p: { xs: 4, md: 8 }, 
          mb: 4, 
          bgcolor: 'primary.dark', 
          color: 'primary.contrastText',
          borderRadius: 4,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 800 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Chip label={course.category} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
            <Chip label={course.difficulty} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
          </Box>
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 3, letterSpacing: '-1px' }}>
            {course.title}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 400, opacity: 0.9, mb: 4, lineHeight: 1.6 }}>
            {course.description}
          </Typography>

          <Box sx={{ display: 'flex', gap: 4, mb: 4, opacity: 0.8 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PlayCircle fontSize="small" /> <Typography>{course.lessonCount} Lessons</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <People fontSize="small" /> <Typography>{course.enrollmentCount} Enrolled</Typography>
            </Box>
          </Box>

          {!course.isEnrolled ? (
            <Button 
              variant="contained" 
              size="large" 
              color="secondary"
              onClick={handleEnroll}
              disabled={enrolling}
              sx={{ px: 6, py: 1.5, fontSize: '1.1rem', borderRadius: 2 }}
            >
              {enrolling ? 'Enrolling...' : 'Enroll Now'}
            </Button>
          ) : (
            <Button 
              variant="contained" 
              size="large" 
              color="success"
              onClick={() => {
                if (lessons.length > 0) {
                  const firstIncomplete = lessons.find(l => !l.isCompleted) || lessons[0];
                  setLocation(`/course/${course.id}/lesson/${firstIncomplete.id}`);
                }
              }}
              sx={{ px: 6, py: 1.5, fontSize: '1.1rem', borderRadius: 2 }}
            >
              Continue Learning
            </Button>
          )}
        </Box>
      </Paper>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>Course Content</Typography>
          <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <List disablePadding>
              {lessons.map((lesson: any, index: number) => {
                const isAccessible = course.isEnrolled;
                return (
                  <React.Fragment key={lesson.id}>
                    {index > 0 && <Divider />}
                    <ListItem 
                      component={isAccessible ? "button" : "div"}
                      onClick={() => {
                        if (isAccessible) {
                          setLocation(`/course/${course.id}/lesson/${lesson.id}`);
                        }
                      }}
                      sx={{ 
                        p: 3, 
                        display: 'flex', 
                        alignItems: 'flex-start',
                        transition: 'background 0.2s',
                        textAlign: 'left',
                        width: '100%',
                        border: 'none',
                        bgcolor: 'transparent',
                        cursor: isAccessible ? 'pointer' : 'default',
                        '&:hover': {
                          bgcolor: isAccessible ? 'action.hover' : 'transparent'
                        }
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 48, mt: 0.5 }}>
                        {lesson.isCompleted ? (
                          <CheckCircle color="success" />
                        ) : isAccessible ? (
                          <PlayCircle color="primary" />
                        ) : (
                          <Lock color="disabled" />
                        )}
                      </ListItemIcon>
                      <ListItemText 
                        primary={
                          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: isAccessible ? 'text.primary' : 'text.disabled' }}>
                            {index + 1}. {lesson.title}
                          </Typography>
                        }
                        secondary={
                          lesson.duration ? (
                            <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                              <AccessTime fontSize="inherit" /> {lesson.duration} mins
                            </Typography>
                          ) : null
                        }
                      />
                    </ListItem>
                  </React.Fragment>
                );
              })}
            </List>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, borderRadius: 3, position: 'sticky', top: 100 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>What you'll learn</Typography>
            <List>
              {[
                "Master the core concepts and principles",
                "Apply best practices in real-world scenarios",
                "Build confidence through hands-on exercises",
                "Earn a certificate of completion"
              ].map((item, i) => (
                <ListItem key={i} disablePadding sx={{ mb: 2, alignItems: 'flex-start' }}>
                  <ListItemIcon sx={{ minWidth: 36, mt: 0.5 }}><CheckCircle color="secondary" fontSize="small" /></ListItemIcon>
                  <ListItemText primary={<Typography variant="body2">{item}</Typography>} />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CourseDetail;
