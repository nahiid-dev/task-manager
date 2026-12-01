import { useEffect, useState } from "react";
import "./App.css";

const API = "/api/tasks";
const emptyForm = { title: "", description: "", priority: "medium", status: "todo", dueDate: "" };
const PRIORITY = { low: "کم", medium: "متوسط", high: "زیاد" };
const STATUS = { todo: "انجام‌نشده", doing: "در حال انجام", done: "انجام‌شده" };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });
  const [error, setError] = useState("");

  async function load() {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => v && params.append(k, v));
      const res = await fetch(`${API}?${params}`);
      if (!res.ok) throw new Error();
      setTasks(await res.json());
      setError("");
    } catch {
      setError("خطا در دریافت تسک‌ها");
    }
  }

  useEffect(() => {
    load();
  }, [filters]);

  async function submit(e) {
    e.preventDefault();
    const body = { ...form, dueDate: form.dueDate || null };
    const res = await fetch(editingId ? `${API}/${editingId}` : API, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "خطا در ذخیره");
      return;
    }
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    load();
  }

  function startEdit(t) {
    setEditingId(t._id);
    setForm({
      title: t.title,
      description: t.description || "",
      priority: t.priority,
      status: t.status,
      dueDate: t.dueDate ? t.dueDate.slice(0, 10) : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function changeStatus(id, status) {
    await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function remove(id) {
    if (!confirm("حذف شود؟")) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    load();
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="app" dir="rtl">
      <h1>مدیریت تسک‌ها</h1>
      {error && <p className="error">{error}</p>}

      <form className="card" onSubmit={submit}>
        <input placeholder="عنوان *" value={form.title} onChange={set("title")} required />
        <textarea placeholder="توضیحات" value={form.description} onChange={set("description")} />
        <div className="row">
          <select value={form.priority} onChange={set("priority")}>
            {Object.entries(PRIORITY).map(([k, v]) => (
              <option key={k} value={k}>اولویت: {v}</option>
            ))}
          </select>
          <select value={form.status} onChange={set("status")}>
            {Object.entries(STATUS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <input type="date" value={form.dueDate} onChange={set("dueDate")} />
        </div>
        <div className="row">
          <button type="submit">{editingId ? "ذخیره تغییرات" : "افزودن"}</button>
          {editingId && (
            <button type="button" className="gray" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              انصراف
            </button>
          )}
        </div>
      </form>

      <div className="row filters">
        <input
          placeholder="جستجو در عنوان..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">همه وضعیت‌ها</option>
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">همه اولویت‌ها</option>
          {Object.entries(PRIORITY).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {tasks.length === 0 && <p className="empty">تسکی وجود ندارد.</p>}

      {tasks.map((t) => (
        <div key={t._id} className={`card task ${t.status}`}>
          <div className="task-head">
            <h3>{t.title}</h3>
            <span className={`badge ${t.priority}`}>{PRIORITY[t.priority]}</span>
          </div>
          {t.description && <p>{t.description}</p>}
          {t.dueDate && <small>سررسید: {new Date(t.dueDate).toLocaleDateString("fa-IR")}</small>}
          <div className="row">
            <select value={t.status} onChange={(e) => changeStatus(t._id, e.target.value)}>
              {Object.entries(STATUS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <button className="gray" onClick={() => startEdit(t)}>ویرایش</button>
            <button className="red" onClick={() => remove(t._id)}>حذف</button>
          </div>
        </div>
      ))}
    </div>
  );
}