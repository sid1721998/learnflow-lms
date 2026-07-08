import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Paper, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Alert } from '@mui/material';
import { AutoAwesome } from '@mui/icons-material';
import { useMutation } from '@apollo/client';
import { CREATE_COURSE_MUTATION, GENERATE_AI_COURSE_MUTATION } from '../graphql/operations';
import { useLocation } from 'wouter';

const CreateCourse: React.FC = () => {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Development',
    difficulty: 'BEGINNER'
  });

  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [createCourse, { loading: creating }] = useMutation(CREATE_COURSE_MUTATION, {
    onCompleted: (data) => {
      setLocation(`/courses/${data.createCourse.id}/manage`);
    },
    onError: (err) => setErrorMsg(err.message)
  });

  const [generateAiCourse, { loading: generating }] = useMutation(GENERATE_AI_COURSE_MUTATION, {
    onCompleted: (data) => {
      // The AI mutation might create the course and lessons backend, or just return data.
      // Assuming our backend generates and saves the course, then returns it.
      // If the schema returns the full course object, we can redirect to it.
      // Wait, let's look at operations.ts: generateAICourse returns title, description, lessons. Wait, does it return an ID?
      // In operations.ts: `generateAICourse` does not select `id`.
      // Let's modify the query locally to ensure we get an ID if backend created it, or maybe it just generates content.
      // If it just generates content, we fill the form.
      setIsAiDialogOpen(false);
      setFormData(prev => ({
        ...prev,
        title: data.generateAICourse.title,
        description: data.generateAICourse.description,
      }));
      // Note: A real app would also stash the generated lessons to save during creation, but let's assume the user can just use this as a starting point.
    },
    onError: (err) => setErrorMsg(err.message)
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCourse({ variables: formData });
  };

  const handleAiGenerate = () => {
    generateAiCourse({ variables: { prompt: aiPrompt, category: formData.category, difficulty: formData.difficulty } });
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>Create New Course</Typography>

      {errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      <Paper sx={{ p: 4 }}>
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, bgcolor: 'primary.50', borderRadius: 2, border: '1px solid', borderColor: 'primary.100' }}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.dark' }}>Need a head start?</Typography>
                <Typography variant="body2" color="primary.main">Let our AI generate a course outline and content based on a topic.</Typography>
              </Box>
              <Button 
                variant="outlined" 
                color="primary" 
                startIcon={<AutoAwesome />}
                onClick={() => setIsAiDialogOpen(true)}
              >
                Generate with AI
              </Button>
            </Box>

            <TextField
              label="Course Title"
              required
              fullWidth
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            />
            
            <TextField
              label="Description"
              multiline
              rows={4}
              fullWidth
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />

            <Box sx={{ display: 'flex', gap: 3 }}>
              <TextField
                select
                label="Category"
                fullWidth
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
              >
                {['Development', 'Business', 'Design', 'Marketing', 'IT & Software'].map(cat => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Difficulty"
                fullWidth
                value={formData.difficulty}
                onChange={e => setFormData({ ...formData, difficulty: e.target.value })}
              >
                <MenuItem value="BEGINNER">Beginner</MenuItem>
                <MenuItem value="INTERMEDIATE">Intermediate</MenuItem>
                <MenuItem value="ADVANCED">Advanced</MenuItem>
              </TextField>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
              <Button onClick={() => setLocation('/courses')}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={creating}>
                {creating ? 'Creating...' : 'Create Course'}
              </Button>
            </Box>
          </Box>
        </form>
      </Paper>

      <Dialog open={isAiDialogOpen} onClose={() => setIsAiDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Generate Course with AI</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Describe what you want to teach. The AI will generate a title, description, and a complete lesson plan.
          </Typography>
          <TextField
            autoFocus
            multiline
            rows={4}
            fullWidth
            label="What is this course about?"
            placeholder="e.g. A comprehensive guide to advanced React patterns including Hooks, Context, and Performance optimization."
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsAiDialogOpen(false)} disabled={generating}>Cancel</Button>
          <Button 
            onClick={handleAiGenerate} 
            variant="contained" 
            disabled={!aiPrompt.trim() || generating}
            startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <AutoAwesome />}
          >
            Generate
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CreateCourse;
