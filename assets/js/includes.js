function main() {
    fetch("/partials/header.html")
        .then((r) => r.text())
        .then((data) => (document.getElementById("header").innerHTML = data));
    fetch("/partials/footer.html")
        .then((r) => r.text())
        .then((data) => (document.getElementById("footer").innerHTML = data));
}
if (document.getElementById("last-modified")) {
  document.getElementById("last-modified").textContent = document.lastModified;
}   
main();
