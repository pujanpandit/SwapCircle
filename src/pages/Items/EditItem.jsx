import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api";
import Swal from "sweetalert2";
import "./EditItem.css";

function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState(""); 
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await API.get("/categories");
      setCategories(res.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await API.get(`/items/${id}`);
        const item = res.data;

        setName(item.name || "");
        setDescription(item.description || "");
        setCategory(item.category || "");
        setCondition(item.condition || "");

        if (item.image) {
          if (item.image.startsWith("uploads/")) {
            setPreview(`http://localhost:5000/${item.image}`);
          } else if (item.image.startsWith("http")) {
            setPreview(item.image);
          } else {
            setPreview(`data:image/jpeg;base64,${item.image}`);
          }
        }
      } catch (err) {
        console.error("Error fetching item:", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Error fetching item details.",
          timer: 1500,
          showConfirmButton: false,
          position: "center",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  const handleAddCategory = async () => {
    if (!newCategory.trim()) {
      Swal.fire({
        icon: "error",
        title: "Enter category name",
        timer: 1500,
        showConfirmButton: false,
        position: "center",
      });
      return;
    }

    const exists = categories.some(
      (cat) => cat.name.toLowerCase() === newCategory.toLowerCase()
    );
    if (exists) {
      Swal.fire({
        icon: "error",
        title: "Category already exists",
        timer: 1500,
        showConfirmButton: false,
        position: "center",
      });
      return;
    }

    try {
      const res = await API.post("/categories", { name: newCategory });
      setCategories([...categories, res.data]);
      setCategory(res.data.name);
      setNewCategory("");
      Swal.fire({
        icon: "success",
        title: "Category added",
        timer: 1000,
        showConfirmButton: false,
        position: "center",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: error.response?.data?.error || "Error adding category",
        timer: 1500,
        showConfirmButton: false,
        position: "center",
      });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("condition", condition);
      if (imageFile) formData.append("image", imageFile);

      await API.put(`/items/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Swal.fire({
        icon: "success",
        title: "Item updated successfully!",
        timer: 1000,
        showConfirmButton: false,
        position: "center",
      });

      setTimeout(() => {
        navigate("/items");
      }, 1000);
    } catch (err) {
      console.error("Error updating item:", err);
      Swal.fire({
        icon: "error",
        title: "Error updating item.",
        timer: 1500,
        showConfirmButton: false,
        position: "center",
      });
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-40">
        <p>Loading item...</p>
      </div>
    );

  return (
    <div className="max-w-lg mx-auto p-6 bg-white shadow-lg rounded-lg mt-10">
      <h2 className="text-2xl font-bold mb-6 text-center">Edit Item</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-gray-700">Item Name</label>
          <input
            type="text"
            className="w-full border p-2 rounded"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-gray-700">Description</label>
          <textarea
            className="w-full border p-2 rounded"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            required
          />
        </div>

        <div>
          <label className="block text-gray-700">Condition</label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="w-full border p-2 rounded"
            required
          >
            <option value="">-- Select Condition --</option>
            <option value="New">New</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>
        </div>

        <div>
          <label className="block text-gray-700">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border p-2 rounded"
          >
            <option value="">-- Select Category --</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginTop: "10px" }}>
          <input
            type="text"
            placeholder="Add New Category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="border p-2 rounded mr-2"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
          >
            Add
          </button>
        </div>

        {preview && (
          <div>
            <label className="block text-gray-700 mb-1">Image Preview</label>
            <img src={preview} alt="preview" className="image-preview" />
          </div>
        )}

        <div>
          <label className="block text-gray-700">Upload Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          Update Item
        </button>
      </form>
    </div>
  );
}

export default EditItem;
