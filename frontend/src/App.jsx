import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout      from './components/admin/AdminLayout';
import AdminDashboard   from './pages/admin/AdminDashboard';
import ManageBooks      from './pages/admin/ManageBooks';
import ManageUsers      from './pages/admin/ManageUsers';
import BorrowRecords    from './pages/admin/BorrowRecords';
import Analytics        from './pages/admin/Analytics';
import MemberLayout     from './components/member/MemberLayout';
import MemberDashboard  from './pages/member/MemberDashboard';
import BrowseBooks      from './pages/member/BrowseBooks';
import MyBooks          from './pages/member/MyBooks';

export default function App() {
  return (
    <Routes>
      {/* Admin section */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index         element={<AdminDashboard />} />
        <Route path="books"  element={<ManageBooks />} />
        <Route path="users"  element={<ManageUsers />} />
        <Route path="borrows"element={<BorrowRecords />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>

      {/* Member section */}
      <Route path="/member" element={<MemberLayout />}>
        <Route index          element={<MemberDashboard />} />
        <Route path="browse"  element={<BrowseBooks />} />
        <Route path="my-books" element={<MyBooks />} />
      </Route>

      {/* Default → admin dashboard */}
      <Route path="/"  element={<Navigate to="/admin" replace />} />
      <Route path="*"  element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
