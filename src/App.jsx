import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import Loader from "./Components/Loader";
import Reports from "./routes/Report";
import Login from "./routes/Login";
import Setting from "./routes/Setting";
import Dashboard from "./routes/Dashboard";
import Riders from "./routes/Riders";
import ViewRider from "./routes/ViewRider";
import LocateRider from "./routes/LocateRider";
import Staff from "./routes/Staff";
import Customers from "./routes/Customers";
import Deliveries from "./routes/Deliveries";
import ViewDelivery from "./routes/ViewDelivery";
import Transactions from "./routes/Transactions";
import RiderEarnings from "./routes/RiderEarnings";
import AddEditStaff from "./routes/AddEditStaff";
import Email from "./routes/Email";
import ViewCustomer from "./routes/ViewCustomer";
import NotFound from "./routes/NotFound";

// ProtectedRoute uses AuthContext
const ProtectedRoute = ({ element }) => {
  const { currentUser } = useContext(AuthContext);

  return currentUser ? element : <Navigate to="/" replace />;
};

// Super Admin Only Route
const SuperAdminRoute = ({ element }) => {
  const { currentUser } = useContext(AuthContext);

  // Safe JSON parsing
  let user = {};
  try {
    user = JSON.parse(sessionStorage.getItem('user') || '{}');
  } catch (e) {
    console.error('Failed to parse user data');
    sessionStorage.removeItem('user');
  }

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== 'super-admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return element;
};

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const router = createBrowserRouter([
    { path: "/", element: <Login /> },
    {
      path: "/transactions",
      element: <ProtectedRoute element={<Transactions />} />,
    },
    {
      path: "/rider-earnings",
      element: <ProtectedRoute element={<RiderEarnings />} />,
    },
    {
      path: "*",
      element: <ProtectedRoute element={<NotFound />} />,
    },
    {
      path: "/dashboard",
      element: <ProtectedRoute element={<Dashboard />} />,
    },
    {
      path: "/add",
      element: <ProtectedRoute element={<Reports />} />,
    },
    {
      path: "/riders",
      element: <ProtectedRoute element={<Riders />} />,
    },
    {
      path: "/riders/view/:id",
      element: <ProtectedRoute element={<ViewRider />} />,
    },
    {
      path: "/riders/locate/:id",
      element: <ProtectedRoute element={<LocateRider />} />,
    },
    {
      path: "/customers",
      element: <ProtectedRoute element={<Customers />} />,
    },
    {
      path: "/customers/view/:id",
      element: <ProtectedRoute element={<ViewCustomer />} />,
    },
    {
      path: "/deliveries",
      element: <ProtectedRoute element={<Deliveries />} />,
    },
    {
      path: "/deliveries/view/:id",
      element: <ProtectedRoute element={<ViewDelivery />} />,
    },
    {
      path: "/staff",
      element: <SuperAdminRoute element={<Staff />} />,
    },
    {
      path: "/add-staff",
      element: <SuperAdminRoute element={<AddEditStaff />} />,
    },
    {
      path: "/edit-staff/:id",
      element: <SuperAdminRoute element={<AddEditStaff />} />,
    },
    {
      path: "/email",
      element: <ProtectedRoute element={<Email />} />,
    },
    {
      path: "/settings",
      element: <ProtectedRoute element={<Setting />} />,
    },
  ]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <RouterProvider router={router} />
      )}
    </>
  );
}

export default App;
