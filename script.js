let posts = JSON.parse(localStorage.getItem("posts")) || [];

/* FIX DATA */
posts = posts.map((p) => ({
  ...p,
  tags: p.tags || [],
}));

let editIndex = -1;
let currentPage = 1;
const perPage = 4;

/* THEME */
function toggleTheme() {
  document.body.classList.toggle("dark");
}

/* MODAL */
function openModal() {
  document.getElementById("modal").style.display = "flex";
}
function closeModal() {
  document.getElementById("modal").style.display = "none";
  clearForm();
}

/* CLEAR */
function clearForm() {
  title.value = "";
  content.value = "";
  tags.value = "";
  image.value = "";
}

/* COMPRESS IMAGE */
function compressImage(file, callback) {
  let reader = new FileReader();
  reader.onload = function (e) {
    let img = new Image();
    img.onload = function () {
      let canvas = document.createElement("canvas");
      let maxWidth = 600;

      let scale = maxWidth / img.width;
      canvas.width = maxWidth;
      canvas.height = img.height * scale;

      let ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      callback(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

/* SAVE */
function savePost() {
  let t = title.value.trim();
  let c = content.value.trim();
  let cat = category.value;
  let tg = tags.value;
  let file = image.files[0];

  if (!t || !c) {
    alert("Isi semua field!");
    return;
  }

  if (file) {
    if (file.size > 500000) {
      alert("Max 500KB!");
      return;
    }

    compressImage(file, function (img) {
      saveData(t, c, cat, tg, img);
    });
  } else {
    saveData(t, c, cat, tg, "");
  }
}

function saveData(title, content, category, tags, image) {
  let data = {
    title,
    content,
    category,
    tags: tags ? tags.split(",").map((t) => t.trim()) : [],
    image,
  };

  if (editIndex === -1) {
    posts.push(data);
  } else {
    posts[editIndex] = data;
    editIndex = -1;
  }

  try {
    localStorage.setItem("posts", JSON.stringify(posts));
  } catch (e) {
    alert("Storage penuh!");
    return;
  }

  renderPosts();
  closeModal();
}

/* RENDER */
function renderPosts() {
  let list = document.getElementById("postList");
  let search = document.getElementById("search").value.toLowerCase();

  let filtered = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(search) ||
      p.category.toLowerCase().includes(search) ||
      (p.tags || []).join(",").toLowerCase().includes(search),
  );

  let start = (currentPage - 1) * perPage;
  let paginated = filtered.slice(start, start + perPage);

  list.innerHTML = "";

  paginated.forEach((p, index) => {
    list.innerHTML += `
        <div class="card">
            ${p.image ? `<img src="${p.image}">` : ""}
            <h3>${p.title}</h3>
            <small>${p.category}</small>
            <p>${p.content.substring(0, 80)}...</p>
            <p>#${(p.tags || []).join(" #")}</p>
            <button onclick="viewPost(${start + index})">Baca</button>
            <button class="btn-warning" onclick="editPost(${start + index})">Edit</button>
            <button class="btn-danger" onclick="deletePost(${start + index})">Hapus</button>
        </div>
        `;
  });

  renderPagination(filtered.length);
}

/* PAGINATION */
function renderPagination(total) {
  let pageCount = Math.ceil(total / perPage);
  let html = "";

  for (let i = 1; i <= pageCount; i++) {
    html += `<button onclick="goPage(${i})">${i}</button>`;
  }

  pagination.innerHTML = html;
}

function goPage(page) {
  currentPage = page;
  renderPosts();
}

/* VIEW */
function viewPost(index) {
  let p = posts[index];
  alert(p.title + "\n\n" + p.content);
}

/* EDIT */
function editPost(index) {
  let p = posts[index];

  title.value = p.title;
  content.value = p.content;
  category.value = p.category;
  tags.value = p.tags.join(",");

  editIndex = index;
  openModal();
}

/* DELETE */
function deletePost(index) {
  if (confirm("Hapus artikel?")) {
    posts.splice(index, 1);
    localStorage.setItem("posts", JSON.stringify(posts));
    renderPosts();
  }
}

/* INIT */
renderPosts();
