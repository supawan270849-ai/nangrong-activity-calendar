/**
 * ระบบปฏิทินกิจกรรม วิทยาลัยเทคนิคนางรอง (Frontend Logic)
 */
document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "nrtc_calendar_events_v2";

  const THAI_MONTHS = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน",
    "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม",
    "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  const THAI_DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];

  const CATEGORY_NAMES = {
    academic: "วิชาการ",
    activity: "กิจกรรมวิทยาลัย",
    meeting: "ประชุม",
    holiday: "วันหยุด"
  };

  const TARGET_NAMES = {
    all: "ทุกกลุ่มเป้าหมาย (ครูและนักศึกษา)",
    staff: "ครูและบุคลากร",
    student: "นักศึกษา ปวช.-ปวส."
  };

  const today = new Date();
  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  const state = {
    year: today.getFullYear(),
    month: today.getMonth(),
    selectedDate: todayStr,
    isAdmin: false,
    viewMode: "grid", // 'grid' | 'list'
    category: "all",
    target: "all",
    search: "",
    events: loadEvents()
  };

  // DOM Elements
  const adminToggle = document.getElementById("adminToggle");
  const modeLabel = document.getElementById("modeLabel");
  const adminBar = document.getElementById("adminBar");
  const openAddModalBtn = document.getElementById("openAddModalBtn");
  const resetDataBtn = document.getElementById("resetDataBtn");

  const prevMonthBtn = document.getElementById("prevMonthBtn");
  const nextMonthBtn = document.getElementById("nextMonthBtn");
  const todayBtn = document.getElementById("todayBtn");
  const monthYearTitle = document.getElementById("monthYearTitle");

  const gridModeBtn = document.getElementById("gridModeBtn");
  const listModeBtn = document.getElementById("listModeBtn");
  const calendarGridWrapper = document.getElementById("calendarGridWrapper");
  const monthlyListWrapper = document.getElementById("monthlyListWrapper");
  const calendarGrid = document.getElementById("calendarGrid");

  const categoryPills = document.getElementById("categoryPills");
  const searchInput = document.getElementById("searchInput");
  const targetSelect = document.getElementById("targetSelect");

  const selectedDateHeading = document.getElementById("selectedDateHeading");
  const quickAddDayBtn = document.getElementById("quickAddDayBtn");
  const dayEventsContainer = document.getElementById("dayEventsContainer");

  const eventFormModal = document.getElementById("eventFormModal");
  const modalTitle = document.getElementById("modalTitle");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const cancelModalBtn = document.getElementById("cancelModalBtn");
  const eventForm = document.getElementById("eventForm");

  // =========================================================
  // LocalStorage & Helpers
  // =========================================================
  function loadEvents() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("LocalStorage read error:", e);
    }
    const defaults = Array.isArray(window.INITIAL_EVENTS) ? [...window.INITIAL_EVENTS] : [];
    saveEvents(defaults);
    return defaults;
  }

  function saveEvents(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.error("LocalStorage write error:", e);
    }
  }

  function toDateStr(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function formatThaiDate(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return `วัน${THAI_DAYS[dt.getDay()]}ที่ ${d} ${THAI_MONTHS[m - 1]} ${y + 543}`;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getFilteredEvents() {
    const keyword = state.search.trim().toLowerCase();
    return state.events.filter((ev) => {
      if (state.category !== "all" && ev.category !== state.category) return false;
      if (state.target !== "all" && ev.target !== "all" && ev.target !== state.target) return false;
      if (keyword) {
        const text = `${ev.title} ${ev.location} ${ev.department} ${ev.description || ""}`.toLowerCase();
        if (!text.includes(keyword)) return false;
      }
      return true;
    });
  }

  // =========================================================
  // Render Functions
  // =========================================================
  function renderAll() {
    monthYearTitle.textContent = `${THAI_MONTHS[state.month]} ${state.year + 543}`;

    if (state.viewMode === "grid") {
      gridModeBtn.classList.add("active");
      listModeBtn.classList.remove("active");
      calendarGridWrapper.classList.remove("hidden");
      monthlyListWrapper.classList.add("hidden");
      renderCalendarGrid();
    } else {
      listModeBtn.classList.add("active");
      gridModeBtn.classList.remove("active");
      monthlyListWrapper.classList.remove("hidden");
      calendarGridWrapper.classList.add("hidden");
      renderMonthlyList();
    }

    renderSelectedDayPanel();
  }

  function renderCalendarGrid() {
    calendarGrid.innerHTML = "";
    const filtered = getFilteredEvents();

    const firstDay = new Date(state.year, state.month, 1).getDay();
    const daysInMonth = new Date(state.year, state.month + 1, 0).getDate();
    const prevMonthDays = new Date(state.year, state.month, 0).getDate();
    const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
      const cell = document.createElement("div");
      cell.className = "day-cell";

      let cYear = state.year;
      let cMonth = state.month;
      let dNum = 0;

      if (i < firstDay) {
        dNum = prevMonthDays - firstDay + i + 1;
        cMonth--;
        if (cMonth < 0) { cMonth = 11; cYear--; }
        cell.classList.add("other-month");
      } else if (i >= firstDay + daysInMonth) {
        dNum = i - (firstDay + daysInMonth) + 1;
        cMonth++;
        if (cMonth > 11) { cMonth = 0; cYear++; }
        cell.classList.add("other-month");
      } else {
        dNum = i - firstDay + 1;
      }

      const cellDate = toDateStr(cYear, cMonth, dNum);
      if (cellDate === todayStr) cell.classList.add("today");
      if (cellDate === state.selectedDate) cell.classList.add("selected");

      const topDiv = document.createElement("div");
      const numSpan = document.createElement("span");
      numSpan.className = "day-num";
      numSpan.textContent = dNum;
      topDiv.appendChild(numSpan);
      cell.appendChild(topDiv);

      // แสดงป้ายกิจกรรมย่อในช่องวันที่ (สูงสุด 2 รายการ + แจ้งจำนวนที่เหลือ)
      const dayEvents = filtered.filter((ev) => ev.date === cellDate);
      if (dayEvents.length > 0) {
        const previewBox = document.createElement("div");
        previewBox.className = "cell-events-preview";

        dayEvents.slice(0, 2).forEach((ev) => {
          const tag = document.createElement("div");
          tag.className = `mini-tag ${ev.category}`;
          tag.textContent = ev.title;
          previewBox.appendChild(tag);
        });

        if (dayEvents.length > 2) {
          const more = document.createElement("div");
          more.style.fontSize = "0.68rem";
          more.style.color = "#64748b";
          more.textContent = `+ อีก ${dayEvents.length - 2} กิจกรรม`;
          previewBox.appendChild(more);
        }

        cell.appendChild(previewBox);
      }

      cell.addEventListener("click", () => {
        state.selectedDate = cellDate;
        state.year = cYear;
        state.month = cMonth;
        renderAll();
      });

      calendarGrid.appendChild(cell);
    }
  }

  function renderMonthlyList() {
    monthlyListWrapper.innerHTML = "";
    const filtered = getFilteredEvents();
    const prefix = `${state.year}-${String(state.month + 1).padStart(2, "0")}`;

    const monthEvents = filtered
      .filter((ev) => ev.date.startsWith(prefix))
      .sort((a, b) => a.date.localeCompare(b.date));

    if (monthEvents.length === 0) {
      monthlyListWrapper.innerHTML = `<div class="empty-box">ไม่พบกิจกรรมในเดือน ${THAI_MONTHS[state.month]} ${state.year + 543}</div>`;
      return;
    }

    monthEvents.forEach((ev) => {
      const dayNum = Number(ev.date.split("-")[2]);
      const item = document.createElement("div");
      item.className = "month-list-item";
      item.innerHTML = `
        <div class="month-list-date">${dayNum}<br><small>${THAI_MONTHS[state.month].slice(0, 3)}</small></div>
        <div style="flex:1;">
          <span class="badge ${ev.category}">${CATEGORY_NAMES[ev.category]}</span>
          <div style="font-weight:600; font-size:0.95rem;">${escapeHTML(ev.title)}</div>
          <div style="font-size:0.8rem; color:#64748b;">🕒 ${escapeHTML(ev.time)} | 📍 ${escapeHTML(ev.location)}</div>
        </div>
      `;
      item.addEventListener("click", () => {
        state.selectedDate = ev.date;
        renderSelectedDayPanel();
      });
      monthlyListWrapper.appendChild(item);
    });
  }

  function renderSelectedDayPanel() {
    selectedDateHeading.textContent = formatThaiDate(state.selectedDate);
    quickAddDayBtn.classList.toggle("hidden", !state.isAdmin);

    const filtered = getFilteredEvents();
    const eventsForDay = filtered.filter((ev) => ev.date === state.selectedDate);

    dayEventsContainer.innerHTML = "";

    if (eventsForDay.length === 0) {
      dayEventsContainer.innerHTML = `
        <div class="empty-box">
          ไม่มีกิจกรรมที่ตรงกับเงื่อนไขในวันที่เลือก<br>
          <small>คลิกวันที่มีแถบสีบนปฏิทินเพื่อดูรายละเอียดกิจกรรม</small>
        </div>
      `;
      return;
    }

    eventsForDay.forEach((ev) => {
      const card = document.createElement("div");
      card.className = `event-detail-card ${ev.category}`;

      const adminButtonsHTML = state.isAdmin
        ? `
          <div class="card-admin-actions">
            <button type="button" class="btn btn-sm btn-edit" data-edit="${ev.id}">แก้ไข</button>
            <button type="button" class="btn btn-sm btn-delete" data-delete="${ev.id}">ลบกิจกรรม</button>
          </div>
        `
        : "";

      card.innerHTML = `
        <span class="badge ${ev.category}">${CATEGORY_NAMES[ev.category]}</span>
        <h4>${escapeHTML(ev.title)}</h4>
        <ul class="event-meta-list">
          <li><strong>เวลา:</strong> ${escapeHTML(ev.time)}</li>
          <li><strong>กลุ่มเป้าหมาย:</strong> ${TARGET_NAMES[ev.target] || ev.target}</li>
          <li><strong>สถานที่:</strong> ${escapeHTML(ev.location)}</li>
          <li><strong>หน่วยงาน:</strong> ${escapeHTML(ev.department)}</li>
        </ul>
        <div class="event-desc">${escapeHTML(ev.description || "ไม่มีรายละเอียดเพิ่มเติม")}</div>
        ${adminButtonsHTML}
      `;

      if (state.isAdmin) {
        card.querySelector(`[data-edit="${ev.id}"]`).addEventListener("click", () => openModal(ev.id));
        card.querySelector(`[data-delete="${ev.id}"]`).addEventListener("click", () => deleteEvent(ev.id));
      }

      dayEventsContainer.appendChild(card);
    });
  }

  // =========================================================
  // Modal CRUD (เพิ่ม / แก้ไข / ลบ)
  // =========================================================
  function openModal(editId = null) {
    eventForm.reset();
    document.getElementById("eventId").value = "";

    if (editId) {
      const ev = state.events.find((item) => item.id === editId);
      if (!ev) return;
      modalTitle.textContent = "แก้ไขข้อมูลกิจกรรม";
      document.getElementById("eventId").value = ev.id;
      document.getElementById("eventTitle").value = ev.title;
      document.getElementById("eventDate").value = ev.date;
      document.getElementById("eventTime").value = ev.time;
      document.getElementById("eventCategory").value = ev.category;
      document.getElementById("eventTarget").value = ev.target;
      document.getElementById("eventLocation").value = ev.location;
      document.getElementById("eventDepartment").value = ev.department;
      document.getElementById("eventDescription").value = ev.description || "";
    } else {
      modalTitle.textContent = "เพิ่มกิจกรรมใหม่";
      document.getElementById("eventDate").value = state.selectedDate;
    }

    eventFormModal.classList.remove("hidden");
  }

  function closeModal() {
    eventFormModal.classList.add("hidden");
  }

  function deleteEvent(id) {
    if (!confirm("ยืนยันการลบกิจกรรมนี้ออกจากปฏิทิน?")) return;
    state.events = state.events.filter((ev) => ev.id !== id);
    saveEvents(state.events);
    renderAll();
  }

  // =========================================================
  // Event Listeners
  // =========================================================
  adminToggle.addEventListener("change", (e) => {
    state.isAdmin = e.target.checked;
    modeLabel.textContent = state.isAdmin ? "โหมดครู / ผู้ดูแล" : "โหมดทั่วไป";
    adminBar.classList.toggle("hidden", !state.isAdmin);
    renderAll();
  });

  prevMonthBtn.addEventListener("click", () => {
    state.month--;
    if (state.month < 0) { state.month = 11; state.year--; }
    renderAll();
  });

  nextMonthBtn.addEventListener("click", () => {
    state.month++;
    if (state.month > 11) { state.month = 0; state.year++; }
    renderAll();
  });

  todayBtn.addEventListener("click", () => {
    const now = new Date();
    state.year = now.getFullYear();
    state.month = now.getMonth();
    state.selectedDate = toDateStr(state.year, state.month, now.getDate());
    renderAll();
  });

  gridModeBtn.addEventListener("click", () => {
    state.viewMode = "grid";
    renderAll();
  });

  listModeBtn.addEventListener("click", () => {
    state.viewMode = "list";
    renderAll();
  });

  categoryPills.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill");
    if (!btn) return;
    categoryPills.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    state.category = btn.dataset.category;
    renderAll();
  });

  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderAll();
  });

  targetSelect.addEventListener("change", (e) => {
    state.target = e.target.value;
    renderAll();
  });

  openAddModalBtn.addEventListener("click", () => openModal());
  quickAddDayBtn.addEventListener("click", () => openModal());

  resetDataBtn.addEventListener("click", () => {
    if (!confirm("รีเซ็ตข้อมูลกิจกรรมกลับเป็นค่าเริ่มต้นใช่หรือไม่?")) return;
    state.events = Array.isArray(window.INITIAL_EVENTS) ? [...window.INITIAL_EVENTS] : [];
    saveEvents(state.events);
    renderAll();
  });

  eventForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("eventId").value;

    const payload = {
      id: id || `nrtc-${Date.now()}`,
      title: document.getElementById("eventTitle").value.trim(),
      date: document.getElementById("eventDate").value,
      time: document.getElementById("eventTime").value.trim(),
      category: document.getElementById("eventCategory").value,
      target: document.getElementById("eventTarget").value,
      location: document.getElementById("eventLocation").value.trim(),
      department: document.getElementById("eventDepartment").value.trim(),
      description: document.getElementById("eventDescription").value.trim()
    };

    if (id) {
      const idx = state.events.findIndex((item) => item.id === id);
      if (idx !== -1) state.events[idx] = payload;
    } else {
      state.events.push(payload);
    }

    const [y, m] = payload.date.split("-").map(Number);
    state.year = y;
    state.month = m - 1;
    state.selectedDate = payload.date;

    saveEvents(state.events);
    closeModal();
    renderAll();
  });

  closeModalBtn.addEventListener("click", closeModal);
  cancelModalBtn.addEventListener("click", closeModal);
  eventFormModal.addEventListener("click", (e) => {
    if (e.target === eventFormModal) closeModal();
  });

  renderAll();
});