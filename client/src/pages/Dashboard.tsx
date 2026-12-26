import { useAuth } from "../hooks/useAuth";

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1>Hello, {user?.name}!</h1>

      <p className="muted">
        Welcome to your Sweety dashboard.
      </p>
    </div>
  );
};

export default Dashboard;