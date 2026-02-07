import React, { useEffect, useState } from "react";
import AverageRating from "../../components/AverageRating";
import API from "../../api";
import Swal from "sweetalert2";

function Profile() {
  const [form, setForm] = useState({ name: "", email: "", bio: "", mobile: "" });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await API.get("/user/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setForm({
          name: res.data.name || "",
          email: res.data.email || "",
          bio: res.data.bio || "",
          mobile: res.data.mobile || "",
          _id: res.data._id,
        });
        if (res.data.profilePic) {
          const imageUrl = `http://localhost:5000${res.data.profilePic}`;
          setPreview(imageUrl);
          localStorage.setItem("profilePic", imageUrl);
        }
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.response?.data?.message || "Error loading profile",
          timer: 1500,
          showConfirmButton: false,
          position: "center",
        });
      }
    };

    const fetchMyItems = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await API.get("/items/my-items", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setItems(res.data);
      } catch (error) {
        console.error("Error fetching my items:", error);
      }
    };

    fetchProfile();
    fetchMyItems();
  }, []);

  useEffect(() => {
    if (!form._id) return;
    const fetchReviews = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await API.get(`/reviews/${form._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setReviews(res.data);
      } catch (error) {
        console.error("Error fetching reviews:", error);
      }
    };
    fetchReviews();
  }, [form._id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("bio", form.bio);
      formData.append("mobile", form.mobile);
      if (image) formData.append("profilePic", image);

      const res = await API.put("/user/me", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      // SweetAlert success
      Swal.fire({
        icon: "success",
        title: res.data.message || "Profile updated successfully!",
        timer: 1000, // 1 sec
        showConfirmButton: false,
        position: "center",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Error updating profile",
        timer: 1500, // 1.5 sec
        showConfirmButton: false,
        position: "center",
      });
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow mt-6">
      <h2 className="text-xl font-bold mb-4">My Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {preview && (
          <img
            src={preview}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover mx-auto"
          />
        )}
        <input
          type="file"
          onChange={(e) => {
            setImage(e.target.files[0]);
            setPreview(URL.createObjectURL(e.target.files[0]));
          }}
          className="w-full border px-4 py-2 rounded"
        />
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border px-4 py-2 rounded"
          placeholder="Name"
        />
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border px-4 py-2 rounded"
          placeholder="Email"
        />
        <input
          type="text"
          value={form.mobile}
          onChange={(e) => setForm({ ...form, mobile: e.target.value })}
          className="w-full border px-4 py-2 rounded"
          placeholder="Mobile Number"
        />
        <textarea
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Enter your bio"
          className="w-full border px-4 py-2 rounded"
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Save Changes
        </button>
      </form>

      <br />
      <AverageRating reviews={reviews || []} />

      <div className="mt-6">
        <h3 className="font-semibold text-lg mb-2">User Reviews</h3>
        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          reviews.map((r) => (
            <div key={r._id} className="bg-gray-50 p-3 rounded-lg mb-2">
              <div className="flex justify-between">
                <span className="font-semibold">{r.reviewer.name}</span>
                <span className="text-yellow-500">{"★".repeat(r.rating)}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Profile;
