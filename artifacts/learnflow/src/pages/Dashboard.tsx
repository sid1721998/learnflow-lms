import React from 'react';
import { Box, Typography, Grid, Paper, CircularProgress, Alert } from '@mui/material';
import { useQuery } from '@apollo/client';
import { DASHBOARD_STATS_QUERY } from '../graphql/operations';
import { People, LibraryBooks, CheckCircle, TrendingUp } from '@mui/icons-material';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useTheme } from '@mui/material/styles';

const StatCard = ({ title, value, icon, trend }: { title: string, value: string | number, icon: React.ReactNode, trend?: string }) => (
  <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <Typography color="text.secondary" variant="subtitle2" sx={{ fontWeight: 600 }}>
        {title}
      </Typography>
      <Box sx={{ color: 'primary.main', opacity: 0.8 }}>
        {icon}
      </Box>
    </Box>
    <Typography variant="h4" sx={{ fontWeight: 700 }}>
      {value}
    </Typography>
    {trend && (
      <Typography variant="caption" color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <TrendingUp fontSize="small" /> {trend}
      </Typography>
    )}
  </Paper>
);

const Dashboard: React.FC = () => {
  const { data, loading, error } = useQuery(DASHBOARD_STATS_QUERY);
  const theme = useTheme();

  if (loading) return <Box sx={{ display: 'flex', p: 4, justifyContent: 'center' }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">Failed to load dashboard data: {error.message}</Alert>;

  const stats = data?.dashboardStats;
  if (!stats) return null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>Dashboard</Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Users" value={stats.totalUsers} icon={<People />} trend="+12% this month" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Students" value={stats.activeStudents} icon={<TrendingUp />} trend="+5% this month" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Courses" value={stats.totalCourses} icon={<LibraryBooks />} trend="3 new" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Completion Rate" value={`${Math.round(stats.completionRate)}%`} icon={<CheckCircle />} trend="+2.4% overall" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>User Activity</Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.userActivityData}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                  <XAxis dataKey="date" stroke={theme.palette.text.secondary} fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke={theme.palette.text.secondary} fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, borderRadius: 8 }}
                  />
                  <Area type="monotone" dataKey="count" stroke={theme.palette.primary.main} strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>Course Completions</Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.courseCompletionData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                  <XAxis dataKey="month" stroke={theme.palette.text.secondary} fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke={theme.palette.text.secondary} fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, borderRadius: 8 }}
                  />
                  <Bar dataKey="completed" fill={theme.palette.secondary.main} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="enrolled" fill={theme.palette.primary.light} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>
      
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>Popular Courses</Typography>
        <Box sx={{ overflowX: 'auto' }}>
          <Box sx={{ minWidth: 600, width: '100%' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', py: 2, borderBottom: `1px solid ${theme.palette.divider}`, mb: 1 }}>
              <Typography variant="subtitle2" color="text.secondary">Course Name</Typography>
              <Typography variant="subtitle2" color="text.secondary" align="right">Enrollments</Typography>
              <Typography variant="subtitle2" color="text.secondary" align="right">Completion Rate</Typography>
            </Box>
            {stats.popularCourses.map((course: any, idx: number) => (
              <Box key={course.courseId} sx={{ 
                display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', py: 2, 
                borderBottom: idx === stats.popularCourses.length - 1 ? 'none' : `1px solid ${theme.palette.divider}` 
              }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{course.title}</Typography>
                <Typography variant="body2" align="right">{course.enrollmentCount}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
                  <Box sx={{ width: '60%', height: 6, bgcolor: theme.palette.divider, borderRadius: 3, overflow: 'hidden' }}>
                    <Box sx={{ width: `${course.completionRate}%`, height: '100%', bgcolor: 'secondary.main' }} />
                  </Box>
                  <Typography variant="body2" align="right" sx={{ minWidth: 40 }}>{Math.round(course.completionRate)}%</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Dashboard;
