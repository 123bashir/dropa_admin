import React, { useState, useEffect, useContext } from "react";
import "./Transactions";
import { FaBoxOpen, FaEye } from "react-icons/fa";
import { Link } from "react-router-dom";
import { FaCalendarDay, FaCalendarAlt, FaCalendar } from "react-icons/fa";
import { MdPayment } from "react-icons/md";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { AuthContext } from "../context/AuthContext"; // ✅ import AuthContext

export default function Orders() {
  const { currentUser } = useContext(AuthContext); // ✅ get token
  const token = currentUser?.token;

  const [summary, setSummary] = useState({
    all: 0,
    today: 0,
    month: 0,
    year: 0,
  });
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch orders from API
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_BASE_URL}/cashier/orders`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();
        console.log("Orders API response:", data);

        if (data.status && data.data) {
          setSummary(data.data.stats || {});
          setProducts(data.data.orders || []); // Assuming API gives "orders" array
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    };

    if (token) {
      fetchOrders();
    }
  }, [token]);

  // ✅ Filtering & Pagination (fixed with String conversion)
  const filtered = products.filter((p) => {
    const id = String(p.id ?? "").toLowerCase();
    const name = String(p.name ?? "").toLowerCase();
    const category = String(p.category ?? "").toLowerCase();
    const status = String(p.status ?? "").toLowerCase();

    return (
      id.includes(search.toLowerCase()) ||
      name.includes(search.toLowerCase()) ||
      category.includes(search.toLowerCase()) ||
      status.includes(search.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filtered.length / entries);
  const startIdx = (page - 1) * entries;
  const endIdx = startIdx + entries;
  const pageData = filtered.slice(startIdx, endIdx);

  useEffect(() => {
    setPage(1);
  }, [search, entries]);

  const handlePrev = () => setPage(page > 1 ? page - 1 : 1);
  const handleNext = () =>
    setPage(page < totalPages ? page + 1 : totalPages);

  // ✅ Print All Orders (with fixes)
  const handlePrint = () => {
    setLoading(true);
    setTimeout(() => {
      try {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(14);
        doc.text("PHARMACY DEPARTMENT", 105, 14, { align: "center" });
        doc.setFontSize(12);
        doc.text("Murtala Muhammad Specialist Hospital", 105, 20, {
          align: "center",
        });
        doc.setFontSize(10);
        doc.text(
          "Address : Kofar Mata Rd, Kano City, Kano 700114, Kano",
          105,
          26,
          { align: "center" }
        );

        // Title
        doc.setFontSize(12);
        doc.text(`List of Orders (${filtered.length})`, 14, 40);

        // Table
        autoTable(doc, {
          startY: 44,
          head: [
            ["S/N", "#ID", "Name", "Category", "Generic Description", "Status"],
          ],
          body: filtered.map((p, i) => [
            i + 1,
            p.id ?? "—",
            p.name ?? "—",
            p.category ?? "—",
            p.description ?? "—",
            p.status ?? "—",
          ]),
          theme: "grid",
          headStyles: { fillColor: [34, 197, 139], textColor: "#fff" },
          styles: { fontSize: 10 },
          margin: { left: 14, right: 14 },
        });

        doc.save("MMHS_Orders_Report.pdf");
      } catch (err) {
        alert("PDF generation failed!");
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="generic-bg">
      <div className="generic-header">
        <h2 className="generic-title">Orders</h2>
        <div className="generic-cards">
          <div className="generic-card">
            <div className="generic-card-icon">
              <MdPayment />
            </div>
            <div>
              <div className="generic-card-main">{summary.all}</div>
              <div className="generic-card-label">All Transactions</div>
            </div>
          </div>
          <div className="generic-card">
            <div className="generic-card-icon">
              <FaCalendarDay />
            </div>
            <div>
              <div className="generic-card-main">{summary.today}</div>
              <div className="generic-card-label">Today Transactions</div>
            </div>
          </div>
          <div className="generic-card">
            <div className="generic-card-icon">
              <FaCalendarAlt />
            </div>
            <div>
              <div className="generic-card-main">{summary.month}</div>
              <div className="generic-card-label">Monthly Transactions</div>
            </div>
          </div>
          <div className="generic-card">
            <div className="generic-card-icon">
              <FaCalendar />
            </div>
            <div>
              <div className="generic-card-main">{summary.year}</div>
              <div className="generic-card-label">Yearly Transactions</div>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="generic-content">
        <div className="generic-products-title">Orders</div>
        <div className="generic-controls">
          <div>
            Show{" "}
            <select
              value={entries}
              onChange={(e) => setEntries(Number(e.target.value))}
              className="generic-select"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>{" "}
            entries
          </div>
          <div className="generic-actions">
            <button
              className="generic-btn generic-print"
              onClick={handlePrint}
              disabled={loading}
              style={{ minWidth: 100 }}
            >
              {loading ? (
                <span className="generic-loader">
                  <span className="generic-loader-dot"></span>
                  <span className="generic-loader-dot"></span>
                  <span className="generic-loader-dot"></span>
                </span>
              ) : (
                "Print All Orders"
              )}
            </button>
          </div>
          <div className="generic-search-wrap">
            Search:{" "}
            <input
              type="text"
              className="generic-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
            />
          </div>
        </div>

        <div className="generic-table-wrapper">
          <table className="generic-table">
            <thead>
              <tr>
                <th>S/N</th>
                <th>#ID</th>
                <th>NAME</th>
                <th>CATEGORY</th>
                <th>GENERIC DESCRIPTION</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map((p, i) => (
                <tr key={p.id + i}>
                  <td>{startIdx + i + 1}</td>
                  <td>{p.id ?? "—"}</td>
                  <td>{p.name ?? "—"}</td>
                  <td>{p.category ?? "—"}</td>
                  <td>{p.description ?? "—"}</td>
                  <td>{p.status ?? "—"}</td>
                  <td>
                    <Link to={`/view/${p.id}`}>
                      <button className="generic-action-btn view">
                        <FaEye />
                      </button>
                    </Link>
                  </td>
                </tr>
              ))}
              {pageData.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "#888" }}>
                    No Orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="generic-footer">
          <span>
            Showing {filtered.length === 0 ? 0 : startIdx + 1} to{" "}
            {Math.min(endIdx, filtered.length)} of {filtered.length} entries
          </span>
          <div className="generic-pagination">
            <button
              className="generic-page-btn"
              onClick={handlePrev}
              disabled={page === 1}
            >
              Previous
            </button>
            <span className="generic-page-num">{page}</span>
            <button
              className="generic-page-btn"
              onClick={handleNext}
              disabled={page === totalPages || totalPages === 0}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
