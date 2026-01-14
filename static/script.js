document.getElementById("btn").addEventListener("click", async () => {
    const response = await fetch("/api/hello");
    const data = await response.json();
    document.getElementById("output").innerText = data.message;
});
