import { useEffect, useMemo, useState } from "react";

function Users() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState("all");

  useEffect(() => {
    fetch("https://api.escuelajs.co/api/v1/users")
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  const filteredUsers = useMemo(() => {
    console.log("Filtering users...");

    if (role === "all") return users;

    return users.filter((user) => user.role === role);
  }, [users, role]);

  return (
    <div>
      <h2>Users</h2>

      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="all">All</option>
        <option value="customer">Customer</option>
        <option value="admin">Admin</option>
      </select>

      <ul>
        {filteredUsers.map((user) => (
          <li key={user.id}>
            {user.name} — {user.role}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Users;
