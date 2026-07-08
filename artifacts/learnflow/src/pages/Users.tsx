import React, { useState } from 'react';
import { Box, Typography, Paper, CircularProgress, Alert, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Chip, IconButton } from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useQuery, useMutation } from '@apollo/client';
import { USERS_QUERY, CREATE_USER_MUTATION, UPDATE_USER_MUTATION, DELETE_USER_MUTATION } from '../graphql/operations';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

const Users: React.FC = () => {
  const { data, loading, error, refetch } = useQuery(USERS_QUERY);
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    role: 'STUDENT'
  });

  const [createUser] = useMutation(CREATE_USER_MUTATION, {
    onCompleted: () => {
      setOpen(false);
      refetch();
    }
  });

  const [updateUser] = useMutation(UPDATE_USER_MUTATION, {
    onCompleted: () => {
      setOpen(false);
      setEditingUser(null);
      refetch();
    }
  });

  const [deleteUser] = useMutation(DELETE_USER_MUTATION, {
    onCompleted: () => refetch()
  });

  if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error.message}</Alert>;

  const handleOpen = (user?: any) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        password: '', // won't update if empty typically, but let's just leave it blank for UI
        role: user.role
      });
    } else {
      setEditingUser(null);
      setFormData({ email: '', firstName: '', lastName: '', password: '', role: 'STUDENT' });
    }
    setOpen(true);
  };

  const handleSave = () => {
    if (editingUser) {
      updateUser({ variables: { id: editingUser.id, role: formData.role, firstName: formData.firstName, lastName: formData.lastName } });
    } else {
      createUser({ variables: formData });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUser({ variables: { id } });
    }
  };


  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Users</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
          Add User
        </Button>
      </Box>

      <Paper sx={{ height: 600, width: '100%' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Joined Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(data?.users || []).map((row: any) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.fullName}</TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>
                      <Chip 
                        label={row.role} 
                        size="small" 
                        color={
                          row.role === 'ADMIN' ? 'error' : 
                          row.role === 'INSTRUCTOR' ? 'primary' : 'default'
                        }
                        sx={{ fontWeight: 500, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell>{new Date(row.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => handleOpen(row)} color="primary">
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDelete(row.id)} color="error">
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingUser ? 'Edit User' : 'Create New User'}</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField 
                label="First Name" 
                fullWidth 
                value={formData.firstName} 
                onChange={e => setFormData({...formData, firstName: e.target.value})} 
              />
              <TextField 
                label="Last Name" 
                fullWidth 
                value={formData.lastName} 
                onChange={e => setFormData({...formData, lastName: e.target.value})} 
              />
            </Box>
            <TextField 
              label="Email" 
              type="email"
              fullWidth 
              value={formData.email} 
              disabled={!!editingUser}
              onChange={e => setFormData({...formData, email: e.target.value})} 
            />
            {!editingUser && (
              <TextField 
                label="Password" 
                type="password"
                fullWidth 
                value={formData.password} 
                onChange={e => setFormData({...formData, password: e.target.value})} 
              />
            )}
            <TextField
              select
              label="Role"
              fullWidth
              value={formData.role}
              onChange={e => setFormData({...formData, role: e.target.value})}
            >
              <MenuItem value="STUDENT">Student</MenuItem>
              <MenuItem value="INSTRUCTOR">Instructor</MenuItem>
              <MenuItem value="ADMIN">Admin</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;
