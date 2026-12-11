import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LabLaunchProvider } from './app/LabLaunchContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { StaffDashboard } from './staff/StaffDashboard';
import { RequireUser, LoginPage, StudentLayout, StudentHome, StudentExperiments, StudentSimulations, StudentHelp, ExperimentRoute, StaffLayout, StaffSimulationRoute, StaffFormRoute, StaffPreviewRoute } from './app/PortalPages';

function RoutesView() {
  return <Routes>
    <Route path="/login" element={<LoginPage/>}/>
    <Route element={<RequireUser role="student"/>}><Route element={<StudentLayout/>}>
      <Route index element={<Navigate to="/student/home" replace/>}/>
      <Route path="student/home" element={<StudentHome/>}/>
      <Route path="student/experiments" element={<StudentExperiments/>}/>
      <Route path="student/simulations" element={<StudentSimulations/>}/>
      <Route path="student/help" element={<StudentHelp/>}/>
      <Route path="experiments/:id" element={<ExperimentRoute/>}/>
      <Route path="experiments/:id/simulation" element={<StaffSimulationRoute/>}/>
    </Route></Route>
    <Route element={<RequireUser role="staff"/>}><Route path="staff" element={<StaffLayout/>}>
      <Route index element={<Navigate to="dashboard" replace/>}/>
      <Route path="dashboard" element={<StaffDashboard/>}/>
      <Route path="experiments" element={<StaffDashboard/>}/>
      <Route path="experiments/new" element={<StaffFormRoute/>}/>
      <Route path="experiments/:id/edit" element={<StaffFormRoute/>}/>
      <Route path="experiments/:id/preview" element={<StaffPreviewRoute/>}/>
    </Route></Route>
    <Route path="*" element={<Navigate to="/student/home" replace/>}/>
  </Routes>;
}

export default function App() {
  return <ErrorBoundary><BrowserRouter><LabLaunchProvider><RoutesView/></LabLaunchProvider></BrowserRouter></ErrorBoundary>;
}
