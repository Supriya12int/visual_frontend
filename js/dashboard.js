const API_BASE = "https://visual-anomaly-detection-3.onrender.com";
const username = localStorage.getItem("username");

if (!username) {
    window.location.href = "index.html";
}

document.getElementById("userInfo").innerText =
    "Logged in as: " + username;

function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}

let historyData = [];
let visibleCount = 5; // show only latest 5

async function loadHistory() {
    const username = localStorage.getItem("username");
    const table = document.getElementById("historyTable");

    const response = await fetch(
        `${API_BASE}/history/${username}`
    );

    historyData = await response.json();

    // newest first
    historyData.reverse();

    renderHistory();
}
function renderHistory() {
    const table = document.getElementById("historyTable");

    table.innerHTML = `
        <tr>
            <th>Image</th>
            <th>Result</th>
            <th>Score</th>
            <th>Time</th>
            <th>Action</th>
        </tr>
    `;

    const slice = historyData.slice(0, visibleCount);
    if (slice.length === 0) {
    table.innerHTML += `
        <tr>
            <td colspan="5" style="text-align:center;color:#777;">
                No detections yet. Upload an image to begin.
            </td>
        </tr>
    `;
    return;
}


    slice.forEach(item => {
        const row = table.insertRow();

        const badge =
            item.result === "DEFECT"
                ? `<span class="badge defect">DEFECT</span>`
                : `<span class="badge normal">NORMAL</span>`;

        row.innerHTML = `
            <td>
    <img src="${item.image}"
         style="width:60px;border-radius:6px;">
</td>

            <td>${badge}</td>
            <td>${item.score.toFixed(3)}</td>
            <td>${item.time}</td>
            <td>
                <button class="view-btn"
                    onclick="openResult(
                        '${item.outline_image}',
                        '${item.filled_image}'
                    )">
                    View
                </button>
            </td>
        `;
    });

    document.getElementById("loadMoreBtn").style.display =
    visibleCount < historyData.length ? "inline-block" : "none";

   document.getElementById("loadLessBtn").style.display =
    visibleCount > 5 ? "inline-block" : "none";

}
function loadMoreHistory() {
    visibleCount += 5;
    renderHistory();
}
function loadLessHistory() {
    visibleCount = Math.max(5, visibleCount - 5);
    renderHistory();
}


function openResult(outline, filled) {
    const outlineImg = document.getElementById("modalOutline");
    const filledImg  = document.getElementById("modalFilled");

    outlineImg.classList.remove("show");
    filledImg.classList.remove("show");

    outlineImg.src = outline + "?t=" + Date.now();
    filledImg.src  = filled  + "?t=" + Date.now();

    outlineImg.onload = () => outlineImg.classList.add("show");
    filledImg.onload  = () => filledImg.classList.add("show");

    document.getElementById("resultModal").style.display = "block";
}



function closeModal() {
    document.getElementById("resultModal").style.display = "none";
}

loadHistory();
