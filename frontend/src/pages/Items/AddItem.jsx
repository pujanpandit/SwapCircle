import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api";
import Swal from "sweetalert2";

function AddItem() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState(""); 
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const navigate = useNavigate();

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

  const handleAddCategory = async () => {
    if (!newCategory) {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("condition", condition); 
      if (image) formData.append("image", image);

      const token = localStorage.getItem("token");

      await API.post("/items", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      Swal.fire({
        icon: "success",
        title: "Item added successfully",
        timer: 1000,
        showConfirmButton: false,
        position: "center",
      });

      setTimeout(() => {
        navigate("/items");
      }, 1000);
    } catch (error) {
      console.log(error.response || error);
      Swal.fire({
        icon: "error",
        title: "Error adding item",
        timer: 1500,
        showConfirmButton: false,
        position: "center",
      });
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-white shadow-lg rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-center">Add Item</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Item Name */}
        <div>
          <label className="block text-gray-700">Item Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-gray-700">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border p-2 rounded"
            rows="3"
            required
          />
        </div>

        {/* Condition */}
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

        {/* Category */}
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

        {/* Add New Category */}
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

        {/* Image Preview */}
        {preview && (
          <div>
            <label className="block text-gray-700 mb-1">Image Preview</label>
            <img src={preview} alt="preview" className="image-preview" />
          </div>
        )}

        {/* Upload Image */}
        <div>
          <label className="block text-gray-700">Upload Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              setImage(file);
              if (file) setPreview(URL.createObjectURL(file));
            }}
            required
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Save Item
        </button>
      </form>
    </div>
  );
}

export default AddItem;
