document.addEventListener("DOMContentLoaded", () => {

  const navArea = document.getElementById("navArea");
  const btn = navArea.querySelector(".toggle_btn");
  const mask = document.getElementById("mask");

  btn.addEventListener("click", () => {
    const isOpen = navArea.classList.toggle("open");
    btn.setAttribute("aria-expanded", isOpen);
  });

  mask.addEventListener("click", () => {
    navArea.classList.remove("open");
    btn.setAttribute("aria-expanded", false);
  });

});