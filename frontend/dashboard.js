const NODE_API = "http://127.0.0.1:8081";
const AI_API = "http://127.0.0.1:5001";

const token = localStorage.getItem("token");

// If user not logged in
if (!token) {
    alert("Login first!");
    window.location = "index.html";
}


// ================= AI PREDICTION =================
async function predict() {

    const fileInput = document.getElementById("image");

    // 1️⃣ check image selected
    if (fileInput.files.length === 0) {
        alert("Please select an image first!");
        return;
    }

    const file = fileInput.files[0];

    const formData = new FormData();
    formData.append("image", file);

    try {

        const res = await fetch(AI_API + "/predict", {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        // show prediction
        document.getElementById("prediction").innerText =
            "AI Category: " + data.category;

        // auto-fill dropdown
        document.getElementById("category").value = data.category;

    } catch (error) {
        console.error(error);
        alert("AI server not responding!");
    }
}



// ================= CREATE WASTE =================
async function createWaste() {

    const title = document.getElementById("title").value;
    const description = document.getElementById("description").value;
    const quantity = document.getElementById("quantity").value;
    const category = document.getElementById("category").value;

    // validation
    if (!title || !category) {
        alert("Title and Category are required!");
        return;
    }

    const body = { title, description, quantity, category };

    try {

        const res = await fetch(NODE_API + "/api/waste/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(body)
        });

        const data = await res.json();

        if (!res.ok) {
            document.getElementById("result").innerText = data.message || "Error creating listing";
            return;
        }

        document.getElementById("result").innerText = data.message;

    } catch (error) {
        console.error(error);
        alert("Backend server not reachable!");
    }
}