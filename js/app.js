async function detect() {
    const API_BASE = "https://visual-anomaly-detection-3.onrender.com";

    const input = document.getElementById("imageInput");
    const status = document.getElementById("status");
    const outlineImg = document.getElementById("outlineImg");
    const filledImg = document.getElementById("filledImg");
    const badge = document.getElementById("resultBadge");
    const loader = document.getElementById("loader");
    const detectBtn = document.querySelector(".primary");

    // reset UI
    outlineImg.src = "";
    filledImg.src = "";
    badge.innerText = "";
    badge.className = "badge";

    if (input.files.length === 0) {
        alert("Please select an image");
        return;
    }

    detectBtn.disabled = true;
    detectBtn.innerText = "Detecting...";
    loader.style.display = "block";
    status.innerText = "Extracting features...";
    const file = input.files[0];
    const allowedTypes = ["image/png", "image/jpeg"];

    if (!allowedTypes.includes(file.type)) {
    alert("Only PNG or JPG images are allowed");
    loader.style.display = "none";
    detectBtn.disabled = false;
    detectBtn.innerText = "Detect Defect";
    return;
}



    const formData = new FormData();
    formData.append("username", localStorage.getItem("username"));
    formData.append("image", input.files[0]);

    try {
        const response = await fetch(`${API_BASE}/predict`, {
            method: "POST",
            body: formData,
            mode: "cors",
            credentials: "omit",
            headers: {
                  "Accept": "application/json"
           }
        });

        if (!response.ok) throw new Error("Backend error");

        const data = await response.json();

        status.innerText =
            `Result: ${data.result} | Score: ${data.anomaly_score.toFixed(3)}`;

        if (data.result === "DEFECT") {
            badge.innerText = "DEFECT";
            badge.className = "badge defect";
        } else {
            badge.innerText = "NORMAL";
            badge.className = "badge normal";
        }

        const cache = "?t=" + Date.now();
        outlineImg.classList.remove("show");
        filledImg.classList.remove("show");

        outlineImg.src = data.outline_image + cache;
        filledImg.src  = data.filled_image + cache;

        outlineImg.onload = () => outlineImg.classList.add("show");
        filledImg.onload  = () => filledImg.classList.add("show");


    } catch (err) {
        console.error(err);
        status.innerText = "❌ Server error. Please try again.";
    } finally {
        loader.style.display = "none";
        detectBtn.disabled = false;
        detectBtn.innerText = "Detect Defect";
    }
}
