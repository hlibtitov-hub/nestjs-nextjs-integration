// Массив отзывов
const testimonials = [
  {
    name: "June Cha",
    position: "Software Engineer",
    photo: "https://randomuser.me/api/portraits/women/44.jpg",
    text: "This platform is an absolute game-changer for competitive programmers.",
  },
  {
    name: "Iida Niskanen",
    position: "Data Engineer",
    photo: "https://randomuser.me/api/portraits/women/67.jpg",
    text: "I can't express enough how valuable this platform has been for me.",
  },
  {
    name: "Renee Sims",
    position: "Cloud engineer",
    photo: "https://randomuser.me/api/portraits/women/12.jpg",
    text: "If you're serious about excelling in competitive coding, look no further.",
  },
  {
    name: "Sasha Ho",
    position: "Phd student",
    photo: "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg",
    text: "I've tried numerous platforms, but none come close to this one.",
  },
  {
    name: "Veeti Seppanen",
    position: "Frontend developer",
    photo: "https://randomuser.me/api/portraits/men/97.jpg",
    text: "This platform exceeds all expectations with its vast array of problems.",
  },
];

// Получаем элементы
const photo = document.getElementById("user-photo");
const nameEl = document.getElementById("user-name");
const position = document.getElementById("user-position");
const text = document.getElementById("user-text");

const nextBtn = document.getElementById("next");
const prevBtn = document.getElementById("prev");

let currentIndex = 0;

// Функция отображения
function showTestimonial(index) {
  const item = testimonials[index];

  photo.src = item.photo;
  nameEl.textContent = item.name;
  position.textContent = item.position;
  text.textContent = item.text;
}

// Следующий
nextBtn.addEventListener("click", () => {
  currentIndex = (currentIndex + 1) % testimonials.length;
  showTestimonial(currentIndex);
});

// Предыдущий
prevBtn.addEventListener("click", () => {
  currentIndex--;
  if (currentIndex < 0) {
    currentIndex = testimonials.length - 1; // цикл
  }
  showTestimonial(currentIndex);
});

// Автопереключение каждые 3 секунды
setInterval(() => {
  currentIndex++;
  if (currentIndex >= testimonials.length) {
    currentIndex = 0;
  }
  showTestimonial(currentIndex);
}, 3000);

// Показ первого отзыва при загрузке
showTestimonial(currentIndex);
photo.onerror = () => {
  photo.src = "https://via.placeholder.com/150";
};

//
const yearEl = document.getElementById("year");
yearEl.textContent = new Date().getFullYear();

const form = document.querySelector(".contact-form");

form.addEventListener("submit", (e) => {
  e.preventDefault(); // prevent actual form submission
  let valid = true;

  form.querySelectorAll("input, textarea").forEach((input) => {
    // Remove existing error
    const next = input.nextElementSibling;
    if (next && next.classList.contains("error")) next.remove();

    // Check if empty
    if (!input.value.trim()) {
      const error = document.createElement("div");
      error.classList.add("error");
      error.textContent = "This field is required";
      input.insertAdjacentElement("afterend", error);
      valid = false;

      // Remove error on focus
      input.addEventListener(
        "focus",
        () => {
          error.remove();
        },
        { once: true },
      );
    }
  });

  if (valid) {
    alert("Form submitted successfully!"); // Replace with sweetalert if available
    form.reset();
  }
});
