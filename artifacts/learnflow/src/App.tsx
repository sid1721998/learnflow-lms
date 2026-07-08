import React, { useState, useMemo, useEffect } from 'react';
import { ApolloProvider } from '@apollo/client';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { apolloClient } from './apolloClient';
import { Router as WouterRouter, Switch, Route } from 'wouter';
import { getTheme } from './theme';
import { AuthProvider } from './context/AuthContext';

// Layouts and Pages (To be created)
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Courses from './pages/Courses';
import CreateCourse from './pages/CreateCourse';
import ManageCourse from './pages/ManageCourse';
import Analytics from './pages/Analytics';
import MyLearning from './pages/MyLearning';
import CourseDetail from './pages/CourseDetail';
import LessonViewer from './pages/LessonViewer';
import Certificates from './pages/Certificates';

function AppContent() {
  const [mode, setMode] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedMode = localStorage.getItem('learnflow_theme') as 'light' | 'dark';
    if (savedMode) setMode(savedMode);
  }, []);

  const toggleTheme = () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    localStorage.setItem('learnflow_theme', newMode);
  };

  const theme = useMemo(() => getTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Switch>
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          
          <Route path="/">
            <Layout toggleTheme={toggleTheme} currentMode={mode}>
              <Switch>
                <Route path="/dashboard" component={Dashboard} />
                <Route path="/users" component={Users} />
                <Route path="/courses" component={Courses} />
                <Route path="/courses/create" component={CreateCourse} />
                <Route path="/courses/:id/manage" component={ManageCourse} />
                <Route path="/analytics" component={Analytics} />
                
                <Route path="/my-learning" component={MyLearning} />
                <Route path="/course/:id" component={CourseDetail} />
                <Route path="/course/:id/lesson/:lessonId" component={LessonViewer} />
                <Route path="/certificates" component={Certificates} />
                
                <Route path="/" component={() => <div className="p-8">Welcome to LearnFlow! Please select an option from the sidebar.</div>} />
                <Route component={() => <div className="p-8">Page Not Found</div>} />
              </Switch>
            </Layout>
          </Route>
        </Switch>
      </WouterRouter>
    </ThemeProvider>
  );
}

function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ApolloProvider>
  );
}

export default App;
