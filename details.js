const API_URL =
  "https://script.google.com/macros/s/AKfycbz1hctR42sUROG7UOtb5SmWdL6Bjz4RcRv-AKISIeJNBv4l-mnmyZ4ibBT5LUcFZ2mngA/exec";

// GET ID FROM URL
const params = new URLSearchParams(window.location.search);
const leadId = params.get("id");

if (!leadId) {
  alert("Invalid lead");
} else {
  fetch(API_URL)
    .then(res => {
      if (!res.ok) {
        throw new Error("Network response was not ok");
      }
      return res.json();
    })
    .then(data => {

      // ✅ HANDLE BOTH SM & RM RESPONSE SHAPES
      let leadsArray = [];

      if (Array.isArray(data)) {
        // SM APP RESPONSE
        leadsArray = data;
      } else if (data && Array.isArray(data.leads)) {
        // RM APP RESPONSE
        leadsArray = data.leads;
      } else {
        alert("Invalid data format");
        return;
      }

      const lead = leadsArray.find(l => String(l.id) === String(leadId));

      if (!lead) {
        alert("Lead not found");
        return;
      }

      bindData(lead);
    })
    .catch(err => {
      console.error(err);
      alert("Failed to load lead details");
    });
}

function bindData(l) {
  document.getElementById("leadName").innerText = l.name || "-";
  document.getElementById("uniqueId").innerText = l.id || "-";
  document.getElementById("timestamp").innerText = l.timestamp || "-";
  document.getElementById("company").innerText = l.company || "-";
  document.getElementById("team").innerText = l.teamName || "-";
  document.getElementById("Location").innerText = l.location || "-";
  document.getElementById("appointment").innerText = l.appointmentDate || "-";
  document.getElementById("nextPlan").innerText = l.nextPlanDate || "-";
  document.getElementById("stage").innerText = l.completedStage || "-";
  document.getElementById("remarks").innerText = l.remarks || "No remarks added";

  document.getElementById("callBtn").href = `tel:${l.mobile || ""}`;
  document.getElementById("waBtn").href = `https://wa.me/91${l.mobile || ""}`;
  document.getElementById("updateBtn").href = l.updateLink || "#";
}

function goBack() {
  history.back();
}
