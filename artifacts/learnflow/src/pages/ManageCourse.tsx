import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, CircularProgress, Alert, List, ListItem, ListItemText, ListItemButton, IconButton, Divider, Chip } from '@mui/material';
import { Add, Delete, DragIndicator, VideoLibrary, Description, Quiz } from '@mui/icons-material';
import { useQuery, useMutation } from '@apollo/client';
import { COURSE_QUERY, UPDATE_COURSE_MUTATION, CREATE_LESSON_MUTATION, UPDATE_LESSON_MUTATION, DELETE_LESSON_MUTATION } from '../graphql/operations';
import { useRoute } from 'wouter';

const ManageCourse: React.FC = () => {
  const [, params] = useRoute('/courses/:id/manage');
  const id = params?.id;

  const { data, loading, error, refetch } = useQuery(COURSE_QUERY, { variables: { id }, skip: !id });
  const [updateCourse] = useMutation(UPDATE_COURSE_MUTATION);
  const [createLesson] = useMutation(CREATE_LESSON_MUTATION, { onCompleted: () => refetch() });
  const [updateLesson] = useMutation(UPDATE_LESSON_MUTATION, { onCompleted: () => refetch() });
  const [deleteLesson] = useMutation(DELETE_LESSON_MUTATION, { onCompleted: () => { setSelectedLesson(null); refetch(); } });

  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [lessonForm, setLessonForm] = useState({ title: '', content: '', videoUrl: '' });
  
  useEffect(() => {
    if (selectedLesson) {
      setLessonForm({
        title: selectedLesson.title || '',
        content: selectedLesson.content || '',
        videoUrl: selectedLesson.videoUrl || ''
      });
    }
  }, [selectedLesson]);

  if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (error || !data?.course) return <Alert severity="error">Course not found</Alert>;

  const course = data.course;
  const lessons = [...(course.lessons || [])].sort((a, b) => a.position - b.position);

  const handleAddLesson = () => {
    createLesson({
      variables: {
        courseId: course.id,
        title: 'New Lesson',
        position: lessons.length + 1,
      }
    });
  };

  const handleSaveLesson = () => {
    if (selectedLesson) {
      updateLesson({
        variables: {
          id: selectedLesson.id,
          title: lessonForm.title,
          content: lessonForm.content,
          videoUrl: lessonForm.videoUrl,
        }
      });
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 3, height: 'calc(100vh - 120px)' }}>
      {/* Left Panel - Curriculum */}
      <Paper sx={{ width: 350, display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem', mb: 1 }} noWrap>
            {course.title}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip label={course.status} size="small" color={course.status === 'PUBLISHED' ? 'success' : 'default'} />
            <Chip label={course.difficulty} size="small" />
          </Box>
        </Box>

        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Curriculum</Typography>
          <IconButton size="small" color="primary" onClick={handleAddLesson}>
            <Add />
          </IconButton>
        </Box>

        <List sx={{ flexGrow: 1, overflowY: 'auto', p: 0 }}>
          {lessons.map((lesson: any, idx: number) => (
            <ListItem 
              key={lesson.id} 
              disablePadding
              sx={{ 
                borderBottom: '1px solid', 
                borderColor: 'divider',
                bgcolor: selectedLesson?.id === lesson.id ? 'action.selected' : 'transparent'
              }}
            >
              <ListItemButton onClick={() => setSelectedLesson(lesson)}>
                <DragIndicator sx={{ color: 'text.disabled', mr: 1, cursor: 'grab' }} fontSize="small" />
                <ListItemText 
                  primary={
                    <Typography variant="body2" sx={{ fontWeight: selectedLesson?.id === lesson.id ? 600 : 400 }}>
                      {idx + 1}. {lesson.title}
                    </Typography>
                  } 
                />
              </ListItemButton>
            </ListItem>
          ))}
          {lessons.length === 0 && (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">No lessons yet.</Typography>
              <Button size="small" sx={{ mt: 1 }} onClick={handleAddLesson}>Add Lesson</Button>
            </Box>
          )}
        </List>
      </Paper>

      {/* Right Panel - Editor */}
      <Paper sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {selectedLesson ? (
          <>
            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Edit Lesson</Typography>
              <Box>
                <IconButton color="error" onClick={() => {
                  if (window.confirm('Delete this lesson?')) deleteLesson({ variables: { id: selectedLesson.id } });
                }}>
                  <Delete />
                </IconButton>
                <Button variant="contained" onClick={handleSaveLesson} sx={{ ml: 2 }}>
                  Save Changes
                </Button>
              </Box>
            </Box>
            
            <Box sx={{ p: 4, overflowY: 'auto', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <TextField
                label="Lesson Title"
                fullWidth
                value={lessonForm.title}
                onChange={e => setLessonForm({...lessonForm, title: e.target.value})}
              />

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <VideoLibrary fontSize="small" /> Video URL (Optional)
                </Typography>
                <TextField
                  placeholder="https://www.youtube.com/embed/..."
                  fullWidth
                  value={lessonForm.videoUrl}
                  onChange={e => setLessonForm({...lessonForm, videoUrl: e.target.value})}
                  helperText="Use embed URLs for best results (e.g. YouTube embed link)"
                />
              </Box>

              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Description fontSize="small" /> Lesson Content
                </Typography>
                <TextField
                  multiline
                  fullWidth
                  minRows={10}
                  placeholder="Write your lesson content here..."
                  value={lessonForm.content}
                  onChange={e => setLessonForm({...lessonForm, content: e.target.value})}
                  sx={{ flexGrow: 1, '& .MuiInputBase-root': { height: '100%', alignItems: 'flex-start' } }}
                />
              </Box>
            </Box>
          </>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'text.secondary' }}>
            <Description sx={{ fontSize: 64, mb: 2, opacity: 0.2 }} />
            <Typography variant="h6">Select a lesson to edit</Typography>
            <Typography variant="body2">Or add a new lesson from the curriculum panel</Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default ManageCourse;
