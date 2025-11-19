import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [authForm, setAuthForm] = useState({ username: "", password: "" });
  const [form, setForm] = useState({ title: "", description: "", location: "", price: "", startDate: "", endDate: "" });
  const [tours, setTours] = useState([]);
  const [editId, setEditId] = useState(null);

  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    const res = await axios.get(`${API}/tours`);
    setTours(res.data);
  };

  const handleSignup = async () => {
    await axios.post(`${API}/auth/signup`, authForm);
    alert("Signup successful!");
  };

  const handleLogin = async () => {
    const res = await axios.post(`${API}/auth/login`, authForm);
    setUser(res.data.user);
    setToken(res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    localStorage.setItem("token", res.data.token);
  };

  const logout = () => {
    setUser(null);
    setToken("");
    localStorage.clear();
  };

  const saveTour = async (e) => {
    e.preventDefault();
    if (editId) {
      await axios.put(`${API}/tours/${editId}`, form, { headers });
    } else {
      await axios.post(`${API}/tours`, form, { headers });
    }
    setForm({ title: "", description: "", location: "", price: "", startDate: "", endDate: "" });
    setEditId(null);
    fetchTours();
  };

  const editTour = (t) => {
    setForm(t);
    setEditId(t._id);
  };

  const deleteTour = async (id) => {
    await axios.delete(`${API}/tours/${id}`, { headers });
    fetchTours();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold text-blue-600 mb-6">🌍 Tour Management System</h1>

      {!user ? (
        <div className="bg-white p-6 rounded-xl shadow w-80 mb-6">
          <h2 className="text-xl mb-3">Login / Signup</h2>
          <input
            className="w-full border p-2 mb-2 rounded"
            placeholder="Username"
            onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
          />
          <input
            className="w-full border p-2 mb-2 rounded"
            type="password"
            placeholder="Password"
            onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
          />
          <div className="flex gap-2">
            <button onClick={handleLogin} className="bg-blue-500 text-white px-4 py-2 rounded w-full">Login</button>
            <button onClick={handleSignup} className="bg-green-500 text-white px-4 py-2 rounded w-full">Signup</button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-gray-700">Hi, {user.username}</span>
            <button onClick={logout} className="bg-red-500 text-white px-3 py-1 rounded">Logout</button>
          </div>

          {/* Form */}
          <form onSubmit={saveTour} className="bg-white p-6 rounded-xl shadow w-full max-w-lg mb-8">
            <h2 className="text-xl mb-3">{editId ? "Edit Tour" : "Add New Tour"}</h2>
            <input
              className="w-full border p-2 mb-2 rounded"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <textarea
              className="w-full border p-2 mb-2 rounded"
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <input
              className="w-full border p-2 mb-2 rounded"
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <input
              className="w-full border p-2 mb-2 rounded"
              type="number"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <div className="flex gap-2">
              <input
                type="date"
                className="border p-2 rounded w-1/2"
                value={form.startDate?.split("T")[0] || ""}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
              <input
                type="date"
                className="border p-2 rounded w-1/2"
                value={form.endDate?.split("T")[0] || ""}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
            <button className="bg-blue-600 text-white w-full mt-3 py-2 rounded">
              {editId ? "Update" : "Add"}
            </button>
          </form>
        </>
      )}

      {/* Tour List */}
      <div className="w-full max-w-3xl bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-blue-100">
            <tr>
              <th className="p-3">Title</th>
              <th className="p-3">Location</th>
              <th className="p-3">Price</th>
              <th className="p-3">Start</th>
              <th className="p-3">End</th>
              {user && <th className="p-3 text-center">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {tours.map(t => (
              <tr key={t._id} className="border-b">
                <td className="p-3">{t.title}</td>
                <td className="p-3">{t.location}</td>
                <td className="p-3">${t.price}</td>
                <td className="p-3">{t.startDate?.slice(0, 10)}</td>
                <td className="p-3">{t.endDate?.slice(0, 10)}</td>
                {user && (
                  <td className="p-3 flex gap-2 justify-center">
                    <button onClick={() => editTour(t)} className="bg-yellow-400 px-3 py-1 rounded text-white">Edit</button>
                    <button onClick={() => deleteTour(t._id)} className="bg-red-500 px-3 py-1 rounded text-white">Delete</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
