/**
 * ข้อมูลกิจกรรมตัวอย่างเริ่มต้นของวิทยาลัยเทคนิคนางรอง
 * สร้างวันที่สัมพันธ์กับเดือนปัจจุบันเพื่อให้เปิดใช้งานและทดสอบได้ทันที
 */
(function () {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  function formatDate(y, m, d) {
    const dt = new Date(y, m, d);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  window.INITIAL_EVENTS = [
    {
      id: "nrtc-1",
      title: "ประชุมครูและบุคลากรทางการศึกษา ประจำเดือน",
      date: formatDate(year, month, 3),
      time: "13:30 - 16:30 น.",
      category: "meeting",
      target: "staff",
      location: "ห้องประชุมชั้น 2 อาคารอำนวยการ",
      department: "ฝ่ายบริหารทรัพยากร",
      description: "ชี้แจงนโยบายการจัดการเรียนการสอน การเตรียมความพร้อมประเมินสถานศึกษา และติดตามแผนปฏิบัติการ"
    },
    {
      id: "nrtc-2",
      title: "ปฐมนิเทศนักศึกษาฝึกประสบการณ์วิชาชีพ ปวช.3 และ ปวส.2",
      date: formatDate(year, month, 7),
      time: "08:30 - 12:00 น.",
      category: "activity",
      target: "student",
      location: "หอประชุมเฉลิมพระเกียรติ วิทยาลัยเทคนิคนางรอง",
      department: "งานอาชีวศึกษาระบบทวิภาคี",
      description: "ชี้แจงแนวปฏิบัติการออกฝึกงานในสถานประกอบการ การบันทึกสมุดประจำตัว และความปลอดภัยในการทำงาน"
    },
    {
      id: "nrtc-3",
      title: "การแข่งขันทักษะวิชาชีพและทักษะพื้นฐาน ระดับสถานศึกษา",
      date: formatDate(year, month, 12),
      time: "08:30 - 16:00 น.",
      category: "academic",
      target: "all",
      location: "อาคารปฏิบัติการทุกแผนกวิชา",
      department: "ฝ่ายวิชาการ และองค์การนักวิชาชีพในอนาคตแห่งประเทศไทย (อวท.)",
      description: "คัดเลือกตัวแทนนักศึกษาแผนกช่างยนต์ ช่างไฟฟ้า ช่างอิเล็กทรอนิกส์ เทคโนโลยีสารสนเทศ และพาณิชยกรรม"
    },
    {
      id: "nrtc-4",
      title: "อบรมเชิงปฏิบัติการพัฒนาเว็บไซต์ด้วย VS Code & GitHub",
      date: formatDate(year, month, 16),
      time: "09:00 - 16:00 น.",
      category: "academic",
      target: "student",
      location: "ห้องปฏิบัติการคอมพิวเตอร์ 3 แผนกเทคโนโลยีสารสนเทศ",
      department: "แผนกวิชาเทคโนโลยีสารสนเทศ",
      description: "ฝึกปฏิบัติการสร้างหน้าเว็บด้วย HTML/CSS/JavaScript และการเผยแพร่ผลงานผ่าน GitHub Pages"
    },
    {
      id: "nrtc-5",
      title: "วันหยุดราชการประจำเดือน (งดการเรียนการสอน)",
      date: formatDate(year, month, 20),
      time: "ตลอดทั้งวัน",
      category: "holiday",
      target: "all",
      location: "วิทยาลัยเทคนิคนางรอง",
      department: "งานสารบรรณ",
      description: "หยุดทำการเรียนการสอนและติดต่อราชการ 1 วัน เปิดทำการปกติในวันถัดไป"
    },
    {
      id: "nrtc-6",
      title: "โครงการจิตอาสาพัฒนาสถานศึกษาและชุมชนอำเภอนางรอง",
      date: formatDate(year, month, 24),
      time: "08:30 - 12:00 น.",
      category: "activity",
      target: "all",
      location: "บริเวณรอบวิทยาลัยและวัดใกล้เคียง",
      department: "งานกิจกรรมนักเรียนนักศึกษา",
      description: "ขอความร่วมมือคณะครูและตัวแทนนักศึกษาทุกแผนกวิชาเข้าร่วมกิจกรรมบำเพ็ญประโยชน์"
    },
    {
      id: "nrtc-7",
      title: "ประชุมคณะกรรมการบริหารสถานศึกษาและหัวหน้าแผนกวิชา",
      date: formatDate(year, month, 28),
      time: "14:00 - 16:30 น.",
      category: "meeting",
      target: "staff",
      location: "ห้องประชุมพนมรุ้ง อาคารอำนวยการ",
      department: "งานวางแผนและงบประมาณ",
      description: "พิจารณาแผนการจัดซื้อครุภัณฑ์การศึกษาและสรุปผลการดำเนินงานประจำเดือน"
    }
  ];
})();