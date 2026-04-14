const exerciseForm = document.getElementById("exercise-form");
const exerciseList = document.getElementById("exercise-list");
const countBadge = document.getElementById("count-badge");
const formWarning = document.getElementById("form-warning");
const levelFilters = document.getElementById("level-filters");

// localStorage에 저장할 때 사용할 키 이름
const STORAGE_KEY = "afterWorkExerciseList";

// 처음 실행 시 보여줄 기본 데이터
const defaultExercises = [
  {
    id: Date.now() + 1,
    type: "복싱",
    time: "2026-04-15T19:30",
    place: "역삼 복싱짐",
    level: "입문",
    joined: false,
  },
  {
    id: Date.now() + 2,
    type: "풋살",
    time: "2026-04-16T20:00",
    place: "잠실 풋살장",
    level: "초급",
    joined: false,
  },
  {
    id: Date.now() + 3,
    type: "러닝",
    time: "2026-04-17T19:00",
    place: "한강공원",
    level: "입문",
    joined: false,
  },
];

// 화면에서 실제로 사용할 배열 (기본값으로 시작)
let exercises = [...defaultExercises];
// 현재 사용자가 선택한 레벨 필터
let currentFilter = "전체";

// 배열 데이터를 localStorage에 문자열(JSON)로 저장
function saveExercises() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exercises));
}

// localStorage에 저장된 데이터를 읽어서 배열로 복원
function loadExercises() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  // 저장된 데이터가 없으면 기본 데이터 사용
  if (!savedData) {
    exercises = [...defaultExercises];
    return;
  }

  try {
    const parsedData = JSON.parse(savedData);

    // 혹시 데이터가 깨졌을 때를 대비한 안전장치
    if (!Array.isArray(parsedData)) {
      exercises = [...defaultExercises];
      return;
    }

    exercises = parsedData;
  } catch (error) {
    // JSON 파싱 실패 시 기본 데이터로 복구
    exercises = [...defaultExercises];
  }
}

function formatDateTime(dateTime) {
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return dateTime;
  return date.toLocaleString("ko-KR", {
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function updateCount(visibleCount) {
  countBadge.textContent = `${visibleCount}개`;
}

// 경고 문구를 화면에 표시
function showWarning(message) {
  formWarning.textContent = message;
}

// 경고 문구를 비우기
function clearWarning() {
  formWarning.textContent = "";
}

// 등록 전에 필수 입력값이 모두 들어왔는지 확인
function validateForm(type, time, place, level) {
  if (!type || !time || !place || !level) {
    showWarning("운동 종류, 시간, 장소, 레벨을 모두 입력해주세요.");
    return false;
  }

  clearWarning();
  return true;
}

// 선택한 필터에 맞는 운동만 남기는 함수
function matchesFilter(level, filter) {
  if (filter === "전체") return true;
  if (filter === "입문") return level === "입문";
  if (filter === "초보") return level === "초급";
  if (filter === "경험자") return level === "중급" || level === "경험자";
  return true;
}

function renderExercises() {
  exerciseList.innerHTML = "";
  const filteredExercises = exercises.filter((item) =>
    matchesFilter(item.level, currentFilter)
  );

  if (filteredExercises.length === 0) {
    exerciseList.innerHTML =
      '<div class="empty-box">선택한 레벨의 운동이 없어요. 다른 필터를 눌러보세요!</div>';
    updateCount(0);
    return;
  }

  filteredExercises.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card exercise-card";
    card.innerHTML = `
      <div class="exercise-top">
        <h3 class="exercise-title">${item.type}</h3>
        <span class="level-tag">${item.level}</span>
      </div>
      <p class="exercise-info">시간: ${formatDateTime(item.time)}</p>
      <p class="exercise-info">장소: ${item.place}</p>
      <div class="card-actions">
        <button class="join-btn ${item.joined ? "joined" : ""}" data-id="${item.id}">
          ${item.joined ? "참여 완료" : "참여하기"}
        </button>
        <button class="delete-btn" data-id="${item.id}">
          삭제하기
        </button>
      </div>
    `;

    exerciseList.appendChild(card);
  });

  updateCount(filteredExercises.length);
}

exerciseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const type = document.getElementById("type").value;
  const time = document.getElementById("time").value;
  const place = document.getElementById("place").value.trim();
  const level = document.getElementById("level").value;

  // 하나라도 비어 있으면 등록을 중단하고 경고 문구 표시
  const isValid = validateForm(type, time, place, level);
  if (!isValid) return;

  const newExercise = {
    id: Date.now(),
    type,
    time,
    place,
    level,
    joined: false,
  };

  exercises.unshift(newExercise);
  // 새 운동 등록 후 바로 저장
  saveExercises();
  exerciseForm.reset();
  clearWarning();
  renderExercises();
});

// 사용자가 다시 입력하면 기존 경고 문구를 지워서 화면을 깔끔하게 유지
exerciseForm.addEventListener("input", clearWarning);
exerciseForm.addEventListener("change", clearWarning);

levelFilters.addEventListener("click", (event) => {
  const selectedButton = event.target.closest(".filter-btn");
  if (!selectedButton) return;

  // 클릭한 버튼의 필터 값을 저장하고 다시 렌더링
  currentFilter = selectedButton.dataset.filter;

  // 선택된 버튼만 active 클래스를 유지해서 색으로 강조
  levelFilters.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.toggle("active", button === selectedButton);
  });

  renderExercises();
});

exerciseList.addEventListener("click", (event) => {
  // 참여 버튼 또는 삭제 버튼 중 어떤 버튼을 눌렀는지 확인
  const button = event.target.closest(".join-btn, .delete-btn");
  if (!button) return;

  const selectedId = Number(button.dataset.id);

  // 삭제 버튼을 누르면 해당 카드 데이터를 배열에서 제거
  if (button.classList.contains("delete-btn")) {
    exercises = exercises.filter((item) => item.id !== selectedId);
    // 삭제 후 localStorage도 즉시 갱신
    saveExercises();
    renderExercises();
    return;
  }

  const selectedExercise = exercises.find((item) => item.id === selectedId);
  if (!selectedExercise) return;

  selectedExercise.joined = !selectedExercise.joined;
  // 참여 상태가 바뀔 때마다 저장
  saveExercises();
  renderExercises();
});

// 페이지가 열릴 때 저장된 데이터 먼저 불러오기
loadExercises();
renderExercises();
