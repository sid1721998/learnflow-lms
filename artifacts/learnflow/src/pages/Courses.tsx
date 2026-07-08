import React, { useState } from 'react';
import { Box, Typography, Button, Grid, Card, CardContent, CardMedia, Chip, IconButton, Menu, MenuItem, CircularProgress, Alert, Paper } from '@mui/material';
import { Add, LibraryBooks, MoreVert, People, PlayLesson } from '@mui/icons-material';
import { useQuery, useMutation } from '@apollo/client';
import { COURSES_QUERY, DELETE_COURSE_MUTATION, PUBLISH_COURSE_MUTATION } from '../graphql/operations';
import { Link, useLocation } from 'wouter';
import { useAuth } from '../context/AuthContext';

const getGradientForCategory = (category: string) => {
  const hash = category?.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) || 0;
  const colors = [
    'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
    'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
    'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
  ];
  return colors[hash % colors.length];
};

const CourseCard = ({ course, onAction }: { course: any, onAction: () => void }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [, setLocation] = useLocation();
  const { role } = useAuth();
  const canEdit = role === 'ADMIN' || role === 'INSTRUCTOR';

  const handleMenu = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };
  const handleClose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setAnchorEl(null);
  };

  const [deleteCourse] = useMutation(DELETE_COURSE_MUTATION, { onCompleted: onAction });
  const [publishCourse] = useMutation(PUBLISH_COURSE_MUTATION, { onCompleted: onAction });

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <Box 
        sx={{ 
          height: 140, 
          background: course.thumbnail ? `url(${course.thumbnail}) center/cover` : getGradientForCategory(course.category || ''),
          position: 'relative'
        }} 
      >
        <Chip 
          label={course.status} 
          size="small"
          sx={{ 
            position: 'absolute', top: 12, right: 12, 
            bgcolor: course.status === 'PUBLISHED' ? 'success.main' : 'warning.main',
            color: 'white', fontWeight: 600
          }} 
        />
        <Chip 
          label={course.difficulty || 'BEGINNER'} 
          size="small"
          sx={{ 
            position: 'absolute', top: 12, left: 12, 
            bgcolor: 'rgba(0,0,0,0.5)',
            color: 'white', fontWeight: 600
          }} 
        />
      </Box>
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, lineHeight: 1.2 }}>
            {course.title}
          </Typography>
          {canEdit && (
            <IconButton size="small" onClick={handleMenu} sx={{ ml: 1, mt: -0.5 }}>
              <MoreVert fontSize="small" />
            </IconButton>
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {course.description || 'No description provided.'}
        </Typography>
        
        <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', gap: 2, color: 'text.secondary' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PlayLesson fontSize="small" />
            <Typography variant="caption">{course.lessonCount || 0} Lessons</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <People fontSize="small" />
            <Typography variant="caption">{course.enrollmentCount || 0} Students</Typography>
          </Box>
        </Box>
      </CardContent>
      
      {canEdit && (
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
          <MenuItem onClick={(e) => { handleClose(e); setLocation(`/courses/${course.id}/manage`); }}>
            Edit Course
          </MenuItem>
          {course.status === 'DRAFT' && (
            <MenuItem onClick={(e) => { handleClose(e); publishCourse({ variables: { id: course.id } }); }}>
              Publish
            </MenuItem>
          )}
          <MenuItem sx={{ color: 'error.main' }} onClick={(e) => { handleClose(e); if (window.confirm('Delete course?')) deleteCourse({ variables: { id: course.id } }); }}>
            Delete
          </MenuItem>
        </Menu>
      )}

      {/* Make the whole card clickable for students or direct to manage for instructors if they just click the card (optional) */}
      {!canEdit && (
        <Button 
          fullWidth 
          variant="contained" 
          sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
          onClick={() => setLocation(`/course/${course.id}`)}
        >
          View Details
        </Button>
      )}
      {canEdit && (
         <Button 
         fullWidth 
         variant="outlined" 
         sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, borderBottom: 'none', borderLeft: 'none', borderRight: 'none' }}
         onClick={() => setLocation(`/courses/${course.id}/manage`)}
       >
         Manage Builder
       </Button>
      )}
    </Card>
  );
};

const Courses: React.FC = () => {
  const { data, loading, error, refetch } = useQuery(COURSES_QUERY);
  const { role } = useAuth();
  const [, setLocation] = useLocation();
  const canEdit = role === 'ADMIN' || role === 'INSTRUCTOR';

  if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error.message}</Alert>;

  const courses = data?.courses || [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Course Catalog</Typography>
        {canEdit && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setLocation('/courses/create')}>
            Create Course
          </Button>
        )}
      </Box>

      {courses.length === 0 ? (
        <Paper sx={{ p: 8, textAlign: 'center', mt: 4 }}>
          <LibraryBooks sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">No courses found</Typography>
          <Typography variant="body2" color="text.disabled" sx={{ mb: 3 }}>
            Get started by creating your first course.
          </Typography>
          {canEdit && (
            <Button variant="outlined" onClick={() => setLocation('/courses/create')}>
              Create Course
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {courses.map((course: any) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={course.id}>
              <CourseCard course={course} onAction={() => refetch()} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Courses;
