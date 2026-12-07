
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import LiveMonitoring from './pages/LiveMonitoring/LiveMonitoring'
import Locations from './pages/Locations/Locations'
import Cameras from './pages/Cameras/Cameras'
import Users from './pages/Users/Users'
import Incidents from './pages/Incidents/Incidents'
import AlertsNotifications from './pages/AlertsNotifications/AlertsNotifications'
import MyAssignments from './pages/MyAssignments/MyAssignments'
import Reports from './pages/Reports/Reports'
import MyProfile from './pages/MyProfile/MyProfile'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/live-monitoring" element={<LiveMonitoring />} />
        <Route path="/locations" element={<Locations />} />
        <Route path="/cameras" element={<Cameras />} />
        <Route path="/users" element={<Users />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/alerts-notifications" element={<AlertsNotifications />} />
        <Route path="/my-assignments" element={<MyAssignments />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/my-profile" element={<MyProfile />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
