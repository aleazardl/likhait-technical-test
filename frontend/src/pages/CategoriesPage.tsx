import React, { useEffect, useState } from "react";
import { fetchCategories, createCategory, updateCategory } from "../services/api";
import { COLORS } from "../constants/colors";
import { getCategoryEmoji } from "../constants/categoryEmojis";
import { Button, Modal } from "../vibes";

const COMMON_EMOJIS = ["🍔","🚗","🎬","🛍️","📄","🏥","📚","✈️","📦","🏠","💼","🎮","🐾","💊","🎵","⚽","🌿","💡","🍺","🎁"];

interface Category {
  id: number;
  name: string;
  emoji?: string;
}

const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);

  // Add state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryEmoji, setNewCategoryEmoji] = useState("📦");
  const [customEmoji, setCustomEmoji] = useState("");

  // Edit state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmoji, setEditEmoji] = useState("📦");
  const [editCustomEmoji, setEditCustomEmoji] = useState("");
  const [editError, setEditError] = useState("");

  // Delete state
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const loadCategories = () => fetchCategories().then(setCategories);

  useEffect(() => { loadCategories(); }, []);

  // Add
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) { alert("Category name is required."); return; }
    try {
      await createCategory(newCategoryName.trim(), customEmoji || newCategoryEmoji);
      await loadCategories();
      handleCloseAdd();
    } catch { alert("Failed to save category."); }
  };

  const handleCloseAdd = () => {
    setIsAddModalOpen(false);
    setNewCategoryName("");
    setNewCategoryEmoji("📦");
    setCustomEmoji("");
  };

  // Edit
  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setEditName(cat.name);
    setEditEmoji(cat.emoji || "📦");
    setEditCustomEmoji("");
    setEditError("");
    setIsEditModalOpen(true);
  };

  const handleEditCategory = async () => {
    if (!editName.trim()) { setEditError("Category name is required."); return; }
    try {
      await updateCategory(editingCategory!.id, editName.trim(), editCustomEmoji || editEmoji);
      await loadCategories();
      setIsEditModalOpen(false);
      setEditingCategory(null);
    } catch { setEditError("Failed to update category."); }
  };

  // Delete
  const handleOpenDelete = (cat: Category) => {
    setDeletingCategory(cat);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await loadCategories();
      setIsDeleteModalOpen(false);
      setDeletingCategory(null);
    } catch { alert("Failed to delete category."); }
  };

  const emojiPicker = (selected: string, custom: string, onSelect: (e: string) => void, onCustom: (e: string) => void) => (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
        {COMMON_EMOJIS.map((emoji) => (
          <button key={emoji} onClick={() => { onSelect(emoji); onCustom(""); }}
            style={{
              fontSize: "1.5rem", padding: "0.4rem", borderRadius: "0.4rem", cursor: "pointer",
              border: `2px solid ${selected === emoji && !custom ? COLORS.primary.p07 : COLORS.border}`,
              background: selected === emoji && !custom ? COLORS.primary.p03 : "transparent",
            }}>
            {emoji}
          </button>
        ))}
      </div>
      <label style={{ display: "block", marginBottom: "0.5rem", color: COLORS.text.primary, fontWeight: 500 }}>
        Or type your own emoji
      </label>
      <input type="text" placeholder="🌟" value={custom}
        onChange={(e) => onCustom(e.target.value)}
        style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: `1px solid ${COLORS.border}`, fontSize: "1.25rem", marginBottom: "0.5rem", boxSizing: "border-box" }}
      />
    </>
  );

  return (
    <div style={{ padding: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1 style={{ color: COLORS.text.primary, margin: 0 }}>Categories</h1>
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>+ New Category</Button>
      </div>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {categories.map((cat) => (
          <li key={cat.id} style={{
            padding: "1rem", marginBottom: "0.5rem",
            background: COLORS.background.card, borderRadius: "0.5rem",
            color: COLORS.text.primary, border: `1px solid ${COLORS.border}`,
            display: "flex", alignItems: "center", gap: "0.75rem",
          }}>
            <span style={{ fontSize: "1.5rem" }}>{cat.emoji || getCategoryEmoji(cat.name)}</span>
            <span style={{ flex: 1 }}>{cat.name}</span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <Button variant="secondary" size="small" onClick={() => handleOpenEdit(cat)}>Edit</Button>
              <Button variant="danger" size="small" onClick={() => handleOpenDelete(cat)}>Delete</Button>
            </div>
          </li>
        ))}
      </ul>

      {/* Add Modal */}
      <Modal isOpen={isAddModalOpen} onClose={handleCloseAdd} title="New Category">
        <div style={{ padding: "1rem 0" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", color: COLORS.text.primary, fontWeight: 500 }}>Category Name</label>
          <input type="text" placeholder="Groceries" value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: `1px solid ${COLORS.border}`, fontSize: "1rem", marginBottom: "1.25rem", boxSizing: "border-box" }}
          />
          <label style={{ display: "block", marginBottom: "0.5rem", color: COLORS.text.primary, fontWeight: 500 }}>Choose Emoji</label>
          {emojiPicker(newCategoryEmoji, customEmoji, setNewCategoryEmoji, setCustomEmoji)}
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "1rem" }}>
            <Button variant="secondary" onClick={handleCloseAdd}>Cancel</Button>
            <Button variant="primary" onClick={handleAddCategory}>Add Category</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Category">
        <div style={{ padding: "1rem 0" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", color: COLORS.text.primary, fontWeight: 500 }}>Category Name</label>
          <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)}
            style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: `1px solid ${COLORS.border}`, fontSize: "1rem", marginBottom: "1.25rem", boxSizing: "border-box" }}
          />
          <label style={{ display: "block", marginBottom: "0.5rem", color: COLORS.text.primary, fontWeight: 500 }}>Choose Emoji</label>
          {emojiPicker(editEmoji, editCustomEmoji, setEditEmoji, setEditCustomEmoji)}
          <div style={{ marginBottom: "1rem", color: COLORS.text.secondary, fontSize: "0.9rem" }}>
            Preview: <span style={{ fontSize: "1.5rem" }}>{editCustomEmoji || editEmoji}</span> {editName || "Category Name"}
          </div>
          {editError && <p style={{ color: "red", marginBottom: "0.75rem" }}>{editError}</p>}
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleEditCategory}>Save Changes</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Category">
        <div style={{ padding: "1rem 0" }}>
          <p style={{ marginBottom: "1.5rem", color: COLORS.text.primary }}>
            Are you sure you want to delete this category?
          </p>
          {deletingCategory && (
            <p style={{ marginBottom: "1.5rem", color: COLORS.text.secondary }}>
              <span style={{ fontSize: "1.5rem" }}>{deletingCategory.emoji || getCategoryEmoji(deletingCategory.name)}</span>{" "}
              <strong>{deletingCategory.name}</strong>
            </p>
          )}
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleConfirmDelete}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CategoriesPage;