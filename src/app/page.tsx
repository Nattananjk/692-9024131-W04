"use client";

import { useState, useEffect } from "react";
import { Tag } from "@/types/tags";

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagName, setTagName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // แสดงแถบแจ้งเตือนอัตโนมัติ 3 วินาที
  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // จัดรูปแบบวันที่เวลาให้อ่านง่าย
  const formatDate = (dateString?: string | Date) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("th-TH", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ดึงข้อมูล Tags ทั้งหมด (GET)
  const fetchTags = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/tags");
      if (res.ok) {
        const data = await res.json();
        setTags(data);
      }
    } catch (error) {
      console.error("Failed to fetch tags:", error);
      showToast("ไม่สามารถโหลดข้อมูลได้", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  // เพิ่ม Tag ใหม่ (POST)
  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName.trim() || submitting) return;

    try {
      setSubmitting(true);
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tag_name: tagName.trim() }),
      });

      if (res.ok) {
        setTagName("");
        showToast("เพิ่มข้อมูล Tag สำเร็จ");
        fetchTags();
      } else {
        const err = await res.json();
        showToast(err.message || "เกิดข้อผิดพลาดในการเพิ่มข้อมูล", "error");
      }
    } catch (error) {
      console.error("Error adding tag:", error);
      showToast("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // เริ่มโหมดแก้ไข
  const startEditing = (tag: Tag) => {
    setEditingId(tag.id);
    setEditName(tag.tag_name);
  };

  // บันทึกการแก้ไข (PUT)
  const handleUpdateTag = async (id: number) => {
    if (!editName.trim()) return;

    try {
      const res = await fetch(`/api/tags/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tag_name: editName.trim() }),
      });

      if (res.ok) {
        setEditingId(null);
        setEditName("");
        showToast("อัปเดตข้อมูลสำเร็จ");
        fetchTags();
      } else {
        const err = await res.json();
        showToast(err.message || "เกิดข้อผิดพลาดในการแก้ไขข้อมูล", "error");
      }
    } catch (error) {
      console.error("Error updating tag:", error);
      showToast("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้", "error");
    }
  };

  // ลบข้อมูล (DELETE)
  const handleDeleteTag = async (id: number, name: string) => {
    if (!confirm(`คุณต้องการลบ "${name}" ใช่หรือไม่?`)) return;

    try {
      const res = await fetch(`/api/tags/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        showToast("ลบข้อมูลเรียบร้อยแล้ว");
        fetchTags();
      } else {
        const err = await res.json();
        showToast(err.message || "เกิดข้อผิดพลาดในการลบข้อมูล", "error");
      }
    } catch (error) {
      console.error("Error deleting tag:", error);
      showToast("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้", "error");
    }
  };

  // กรองรายการตามคำค้นหา
  const filteredTags = tags.filter(
    (tag) =>
      tag.tag_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(tag.id).includes(searchQuery)
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 py-10 px-4">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium transition-all ${
            toast.type === "success" ? "bg-emerald-600" : "bg-rose-600"
          }`}
        >
          <span>{toast.type === "success" ? "✓" : "✕"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        {/* Header Card */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              ระบบจัดการข้อมูล Tags
            </h1>
            <p className="text-blue-100 text-sm mt-1">
              Full-Stack CRUD Application (Next.js + MySQL)
            </p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-center">
            <span className="text-xs uppercase tracking-wider text-blue-100 block">
              ทั้งหมด
            </span>
            <span className="text-2xl font-bold">{tags.length}</span>
            <span className="text-xs text-blue-100 ml-1">รายการ</span>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-b-2xl shadow-xl p-6 border border-slate-100">
          {/* ฟอร์มเพิ่ม Tag ใหม่ */}
          <form onSubmit={handleAddTag} className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              type="text"
              placeholder="กรอกชื่อ Tag ใหม่ที่ต้องการเพิ่ม..."
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
            <button
              type="submit"
              disabled={submitting || !tagName.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-medium px-6 py-2.5 rounded-xl shadow-sm hover:shadow transition cursor-pointer disabled:cursor-not-allowed"
            >
              {submitting ? "กำลังบันทึก..." : "+ เพิ่มข้อมูล"}
            </button>
          </form>

          {/* ช่องค้นหาและปุ่มรีเฟรช */}
          <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
            <div className="relative flex-1 max-w-xs">
              <input
                type="text"
                placeholder="ค้นหาชื่อ หรือ ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-8 py-1.5 text-sm text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1.5 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              onClick={fetchTags}
              className="text-xs text-slate-500 hover:text-blue-600 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition"
            >
              ↻ รีเฟรชข้อมูล
            </button>
          </div>

          {/* ตารางแสดงรายการ Tags */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></div>
              <p className="text-slate-500 text-sm">กำลังโหลดข้อมูล...</p>
            </div>
          ) : filteredTags.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-slate-500 font-medium">
                {searchQuery ? "ไม่พบข้อมูลที่ตรงกับคำค้นหา" : "ยังไม่มีข้อมูล Tag ในระบบ"}
              </p>
              <p className="text-slate-400 text-xs mt-1">
                {searchQuery ? "ลองเปลี่ยนคำค้นหาใหม่อีกครั้ง" : "พิมพ์ชื่อ Tag ในช่องด้านบนเพื่อเริ่มต้นเพิ่มข้อมูล"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-4 w-16 text-center">ID</th>
                    <th className="py-3.5 px-4">ชื่อ Tag</th>
                    <th className="py-3.5 px-4 hidden sm:table-cell">สร้างเมื่อ</th>
                    <th className="py-3.5 px-4 hidden md:table-cell">อัปเดตล่าสุด</th>
                    <th className="py-3.5 px-4 text-right w-40">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                  {filteredTags.map((tag) => (
                    <tr
                      key={tag.id}
                      className="hover:bg-blue-50/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block bg-slate-100 text-slate-600 font-mono text-xs font-semibold px-2.5 py-1 rounded-md">
                          #{tag.id}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium">
                        {editingId === tag.id ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleUpdateTag(tag.id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="w-full border border-blue-500 rounded-lg px-3 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            autoFocus
                          />
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {tag.tag_name}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 hidden sm:table-cell">
                        {formatDate(tag.created_at)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 hidden md:table-cell">
                        {formatDate(tag.updated_at)}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5">
                        {editingId === tag.id ? (
                          <>
                            <button
                              onClick={() => handleUpdateTag(tag.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              บันทึก
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="bg-slate-400 hover:bg-slate-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              ยกเลิก
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEditing(tag)}
                              className="bg-amber-50 hover:bg-amber-500 text-amber-700 hover:text-white border border-amber-200 hover:border-amber-500 text-xs font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              แก้ไข
                            </button>
                            <button
                              onClick={() => handleDeleteTag(tag.id, tag.tag_name)}
                              className="bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-rose-600 text-xs font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              ลบ
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}