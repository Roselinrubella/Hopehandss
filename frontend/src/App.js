import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import VolunteerList from './components/VolunteerList';
import VolunteerDetail from './components/VolunteerDetail';
import VolunteerForm from './components/VolunteerForm';
import BulkImport from './components/BulkImport';
import Login from './components/Login';
import PrivateRoute from './utils/PrivateRoute';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/add-volunteer" element={<VolunteerForm />} />

            <Route element={<PrivateRoute />}>
              <Route path="/" element={<VolunteerList />} />
              <Route path="/volunteers/:id" element={<VolunteerDetail />} />
              <Route path="/edit-volunteer/:id" element={<VolunteerForm />} />
              <Route path="/bulk-import" element={<BulkImport />} />
            </Route>
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
