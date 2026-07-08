import React, { useState } from 'react';
import { Box, Typography, Button, Paper, CircularProgress, Alert, IconButton, Divider } from '@mui/material';
import { useQuery, useMutation } from '@apollo/client';
import { COURSE_QUERY, COMPLETE_LESSON_MUTATION } from '../graphql/operations';
import { useRoute, useLocation } from 'wouter';
import { ArrowBack, CheckCircleOutlined, ChevronLeft, ChevronRight } from '@mui/icons-material';

const LessonViewer: React.FC = () => {
  const [, params] = useRoute('/course/:id/lesson/:lessonId');
  const courseId = params?.id;
  const lessonId = params?.lessonId;
  const [, setLocation] = useLocation();

  const { data, loading, error, refetch } = useQuery(COURSE_QUERY, { variables: { id: courseId }, skip: !courseId });
  const [completeLesson, { loading: completing }] = useMutation(COMPLETE_LESSON_MUTATION, {
    onCompleted: () => refetch()
  });

  if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (error || !data?.course) return <Alert severity="error">Failed to load lesson</Alert>;

  const course = data.course;
  const lessons = [...(course.lessons || [])].sort((a: any, b: any) => a.position - b.position);
  const currentIndex = lessons.findIndex((l: any) => l.id === lessonId);
  const currentLesson = lessons[currentIndex];
  
  if (!currentLesson) return <Alert severity="error">Lesson not found</Alert>;

  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const handleComplete = () => {
    completeLesson({ variables: { lessonId: currentLesson.id } });
  };

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3, pb: 10 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton onClick={() => setLocation(`/course/${course.id}`)}>
          <ArrowBack />
        </IconButton>
        <Typography color="text.secondary" variant="subtitle2">
          {course.title} / Lesson {currentIndex + 1} of {lessons.length}
        </Typography>
      </Box>

      <Typography variant="h3" sx={{ fontWeight: 800 }}>
        {currentLesson.title}
      </Typography>

      {currentLesson.videoUrl && (
        <Paper sx={{ overflow: 'hidden', borderRadius: 3, bgcolor: 'black', aspectRatio: '16/9' }}>
          <iframe
            src={currentLesson.videoUrl}
            title={currentLesson.title}
            width="100%"
            height="100%"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </Paper>
      )}

      {currentLesson.content && (
        <Paper sx={{ p: 4, borderRadius: 3, typography: 'body1', lineHeight: 1.8 }}>
          {/* Simple render - in a real app use markdown parser */}
          {currentLesson.content.split('\n').map((paragraph: string, i: number) => (
            <Typography key={i} paragraph>{paragraph}</Typography>
          ))}
        </Paper>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button 
          variant="outlined" 
          startIcon={<ChevronLeft />}
          disabled={!prevLesson}
          onClick={() => prevLesson && setLocation(`/course/${course.id}/lesson/${prevLesson.id}`)}
        >
          Previous Lesson
        </Button>

        <Box sx={{ display: 'flex', gap: 2 }}>
          {!currentLesson.isCompleted ? (
            <Button 
              variant="contained" 
              color="success" 
              startIcon={<CheckCircleOutlined />}
              onClick={handleComplete}
              disabled={completing}
            >
              Mark as Complete
            </Button>
          ) : (
            <Chip label="Completed" color="success" icon={<CheckCircleOutlined />} sx={{ px: 1, py: 2.5, borderRadius: 2 }} />
          )}

          <Button 
            variant="contained" 
            endIcon={<ChevronRight />}
            disabled={!nextLesson}
            onClick={() => nextLesson && setLocation(`/course/${course.id}/lesson/${nextLesson.id}`)}
          >
            Next Lesson
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

// Helper since Chip isn't imported from MUI directly in the file
import { Chip } from '@mui/material';

export default LessonViewer;
