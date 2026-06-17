document.addEventListener("DOMContentLoaded", () => {
  // --- STATE ---
  const state = {
    user: {
      nickname: "",
      grade: ""
    },
    currentStep: 1,
    selections: {
      genre: "",
      atmosphere: "",
      style: "",
      length: ""
    }
  };

  // --- DOM ELEMENTS ---
  // Panels
  const panelLanding = document.getElementById("panelLanding");
  const panelSurvey = document.getElementById("panelSurvey");
  const panelResults = document.getElementById("panelResults");

  // Landing Elements
  const userInfoForm = document.getElementById("userInfoForm");
  const inputNickname = document.getElementById("inputNickname");
  const gradeSelector = document.getElementById("gradeSelector");
  const selectedGradeInput = document.getElementById("selectedGrade");
  const btnStartSurvey = document.getElementById("btnStartSurvey");
  const landingTop5Grid = document.getElementById("landingTop5Grid");
  const btnLogo = document.getElementById("btnLogo");

  // Survey Elements
  const surveyForm = document.getElementById("surveyForm");
  const surveyProgressFill = document.getElementById("surveyProgressFill");
  const btnPrevStep = document.getElementById("btnPrevStep");
  const btnNextStep = document.getElementById("btnNextStep");
  const surveySteps = document.querySelectorAll(".survey-step");
  const optionCards = document.querySelectorAll(".option-card");

  // Results Elements
  const resultsGrid = document.getElementById("resultsGrid");
  const resultsUserGreeting = document.getElementById("resultsUserGreeting");
  const resultsSummaryDesc = document.getElementById("resultsSummaryDesc");
  const btnRestartSurvey = document.getElementById("btnRestartSurvey");

  // Modal Elements
  const modalDetails = document.getElementById("modalDetails");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalBookCover = document.getElementById("modalBookCover");
  const modalCoverAuthor = document.getElementById("modalCoverAuthor");
  const modalCoverTitle = document.getElementById("modalCoverTitle");
  const modalCoverOriginal = document.getElementById("modalCoverOriginal");
  const modalCoverGenre = document.getElementById("modalCoverGenre");
  const modalCoverPages = document.getElementById("modalCoverPages");

  const modalTextTitle = document.getElementById("modalTextTitle");
  const modalTextOriginal = document.getElementById("modalTextOriginal");
  const modalTextAuthor = document.getElementById("modalTextAuthor");
  const modalTagsContainer = document.getElementById("modalTagsContainer");
  const modalWarningAlert = document.getElementById("modalWarningAlert");
  const modalTextDescription = document.getElementById("modalTextDescription");
  const modalTextRecommendation = document.getElementById("modalTextRecommendation");
  const modalTextAuthorName = document.getElementById("modalTextAuthorName");
  const modalTextAuthorDesc = document.getElementById("modalTextAuthorDesc");

  // --- INITIALIZATION ---
  initApp();

  function initApp() {
    createSakuraPetals();
    renderLandingTop5();
    setupEventListeners();
  }

  // --- SAKURA PETAL PARTICLE GENERATOR ---
  function createSakuraPetals() {
    const container = document.getElementById("sakuraContainer");
    if (!container) return;
    
    const petalCount = 18;
    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement("div");
      petal.className = "petal";
      
      petal.style.left = Math.random() * 100 + "vw";
      petal.style.top = Math.random() * -20 - 20 + "px";
      petal.style.width = Math.random() * 8 + 7 + "px";
      petal.style.height = Math.random() * 7 + 7 + "px";
      
      const speed = Math.random() * 6 + 7;
      petal.style.animationDuration = speed + "s";
      petal.style.animationDelay = Math.random() * 10 + "s";
      
      const pinkHue = Math.floor(Math.random() * 20) + 180;
      petal.style.backgroundColor = `rgba(255, ${pinkHue}, 208, 0.65)`;
      
      container.appendChild(petal);

      petal.addEventListener("animationiteration", () => {
        petal.style.left = Math.random() * 100 + "vw";
        petal.style.top = Math.random() * -20 - 20 + "px";
        petal.style.animationDuration = (Math.random() * 6 + 7) + "s";
      });
    }
  }

  // --- EVENT LISTENERS ---
  function setupEventListeners() {
    // Logo Click (Reset)
    btnLogo.addEventListener("click", () => {
      if (confirm("처음 화면으로 돌아가시겠습니까? 작성 중인 설문이 초기화됩니다.")) {
        resetToLanding();
      }
    });

    // Grade Select Grid
    const gradeButtons = gradeSelector.querySelectorAll(".grade-btn");
    gradeButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        gradeButtons.forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        const val = btn.getAttribute("data-grade");
        selectedGradeInput.value = val;
        state.user.grade = val;
      });
    });

    // Start Survey Form submit
    userInfoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const nickname = inputNickname.value.trim();
      const grade = selectedGradeInput.value;

      if (!nickname || nickname.length < 2) {
        alert("닉네임을 2자 이상 입력해 주세요.");
        return;
      }
      if (!grade) {
        alert("학년을 선택해 주세요.");
        return;
      }

      state.user.nickname = nickname;
      state.user.grade = grade;

      switchPanel(panelLanding, panelSurvey);
      updateSurveyStep(1);
    });

    // Option Cards select (Survey steps)
    optionCards.forEach(card => {
      card.addEventListener("click", () => {
        const question = card.getAttribute("data-question");
        const value = card.getAttribute("data-value");

        const stepContainer = card.closest(".survey-step");
        stepContainer.querySelectorAll(".option-card").forEach(c => c.classList.remove("selected"));
        
        card.classList.add("selected");
        state.selections[question] = value;

        setTimeout(() => {
          if (state.currentStep < 4) {
            goToStep(state.currentStep + 1);
          } else {
            btnNextStep.focus();
          }
        }, 350);
      });
    });

    // Prev step nav
    btnPrevStep.addEventListener("click", () => {
      if (state.currentStep > 1) {
        goToStep(state.currentStep - 1);
      }
    });

    // Next step / Submit
    btnNextStep.addEventListener("click", () => {
      const currentStepContainer = document.querySelector(`.survey-step[data-step="${state.currentStep}"]`);
      const selectedOption = currentStepContainer.querySelector(".option-card.selected");

      if (!selectedOption) {
        alert("질문에 대한 답변을 선택해 주세요.");
        return;
      }

      if (state.currentStep < 4) {
        goToStep(state.currentStep + 1);
      } else {
        generateRecommendations();
      }
    });

    // Restart Survey
    btnRestartSurvey.addEventListener("click", () => {
      resetToLanding();
    });

    // Close Modal Events
    modalCloseBtn.addEventListener("click", closeModal);
    modalDetails.addEventListener("click", (e) => {
      if (e.target === modalDetails) closeModal();
    });
    
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalDetails.classList.contains("active")) {
        closeModal();
      }
    });
  }

  // --- NAVIGATION CONTROLLERS ---
  function switchPanel(fromPanel, toPanel) {
    fromPanel.classList.remove("active");
    setTimeout(() => {
      fromPanel.style.display = "none";
      toPanel.style.display = "block";
      setTimeout(() => {
        toPanel.classList.add("active");
      }, 50);
    }, 400);
  }

  function goToStep(stepNum) {
    if (stepNum < 1 || stepNum > 4) return;
    updateSurveyStep(stepNum);
  }

  function updateSurveyStep(stepNum) {
    state.currentStep = stepNum;

    surveySteps.forEach(step => {
      step.classList.remove("active");
      if (parseInt(step.getAttribute("data-step")) === stepNum) {
        step.classList.add("active");
      }
    });

    const progressPercent = (stepNum / 4) * 100;
    surveyProgressFill.style.width = `${progressPercent}%`;

    if (stepNum === 1) {
      btnPrevStep.style.visibility = "hidden";
    } else {
      btnPrevStep.style.visibility = "visible";
    }

    if (stepNum === 4) {
      btnNextStep.textContent = "추천 결과 보기";
    } else {
      btnNextStep.textContent = "다음으로";
    }
  }

  function resetToLanding() {
    state.currentStep = 1;
    state.selections = { genre: "", atmosphere: "", style: "", length: "" };
    
    userInfoForm.reset();
    selectedGradeInput.value = "";
    gradeSelector.querySelectorAll(".grade-btn").forEach(btn => btn.classList.remove("selected"));
    optionCards.forEach(card => card.classList.remove("selected"));

    // Pick a new set of random recommendations when resetting to landing
    renderLandingTop5();

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (panelSurvey.classList.contains("active")) {
      switchPanel(panelSurvey, panelLanding);
    } else if (panelResults.classList.contains("active")) {
      switchPanel(panelResults, panelLanding);
    }
  }

  // --- RENDERING LANDING RECOMMENDATIONS (SHUFFLE 5 RANDOM UNIQUE BOOKS) ---
  function renderLandingTop5() {
    // Pick 5 random unique books from the 15 available
    const shuffled = [...window.BOOKS_DATA].sort(() => 0.5 - Math.random());
    const random5 = shuffled.slice(0, 5);

    landingTop5Grid.innerHTML = "";
    random5.forEach(book => {
      const card = createBookCardElement(book, false);
      landingTop5Grid.appendChild(card);
    });
  }

  // --- RECOMMENDATION ENGINE ---
  function generateRecommendations() {
    const userGenre = state.selections.genre;
    const userAtmosphere = state.selections.atmosphere;
    const userStyle = state.selections.style;
    const userLength = state.selections.length;

    const scoredBooks = window.BOOKS_DATA.map(book => {
      let score = 0;
      
      // Genre Match (40 Points)
      if (book.genres.includes(userGenre)) {
        score += 40;
      }
      
      // Atmosphere Match (30 Points)
      if (book.atmospheres.includes(userAtmosphere)) {
        score += 30;
      }
      
      // Style Match (20 Points)
      if (book.styles.includes(userStyle)) {
        score += 20;
      }
      
      // Length Match (10 Points)
      if (book.lengths.includes(userLength)) {
        score += 10;
      }

      return {
        ...book,
        matchScore: score
      };
    });

    // Sort scored books: highest score first
    scoredBooks.sort((a, b) => b.matchScore - a.matchScore);

    // Filter top 3 matches
    const recommendations = scoredBooks.slice(0, 3);

    renderResults(recommendations);
    switchPanel(panelSurvey, panelResults);
  }

  // --- RENDERING RESULTS ---
  function renderResults(books) {
    resultsUserGreeting.textContent = `안녕하세요, ${state.user.nickname} 님! (${state.user.grade} 독자)`;
    resultsSummaryDesc.innerHTML = `
      선택하신 취향 <strong>[${state.selections.genre} &middot; ${state.selections.atmosphere} &middot; ${state.selections.style} &middot; ${state.selections.length.split('(')[0]}]</strong> 분석 완료!<br>
      독자님의 감성과 성향에 완벽히 매칭된 추천 도서를 서가에서 가져왔습니다.
    `;

    resultsGrid.innerHTML = "";
    books.forEach(book => {
      const card = createBookCardElement(book, true);
      resultsGrid.appendChild(card);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // --- BOOK CARD DOM BUILDER ---
  function createBookCardElement(book, showMatchScore = false) {
    const cardDiv = document.createElement("div");
    cardDiv.className = "book-card";
    cardDiv.id = `bookCard-${book.id}`;

    let matchBadgeHTML = "";
    if (showMatchScore) {
      matchBadgeHTML = `<div class="match-badge">${book.matchScore}% 일치</div>`;
    }

    cardDiv.innerHTML = `
      ${matchBadgeHTML}
      <div class="book-cover-wrapper">
        <div class="book-cover pattern-${book.coverStyle.pattern}" style="background: ${book.coverStyle.gradient};">
          <div class="cover-header">
            <div class="cover-author">${book.author}</div>
            <div class="cover-title">${book.title}</div>
            <div class="cover-original">${book.originalTitle}</div>
          </div>
          <div class="cover-footer">
            <span class="cover-genre-tag">${book.genres[0]}</span>
            <span class="cover-pages">${book.pages}</span>
          </div>
        </div>
      </div>
      <div class="card-details">
        <h4 class="card-title">${book.title}</h4>
        <span class="card-author-info">${book.author}</span>
        <p class="card-desc">${book.description}</p>
        <div class="card-actions">
          <button type="button" class="btn-primary btn-card" id="btnDetails-${book.id}">작품 정보 보기</button>
        </div>
      </div>
    `;

    const btnDetails = cardDiv.querySelector(`.btn-card`);
    btnDetails.addEventListener("click", () => {
      openDetailsModal(book);
    });

    return cardDiv;
  }

  // --- MODAL CONTROLLERS ---
  function openDetailsModal(book) {
    // 1. Cover setup
    modalBookCover.className = `book-cover pattern-${book.coverStyle.pattern}`;
    modalBookCover.style.background = book.coverStyle.gradient;
    modalCoverAuthor.textContent = book.author;
    modalCoverTitle.textContent = book.title;
    modalCoverOriginal.textContent = book.originalTitle;
    modalCoverGenre.textContent = book.genres[0];
    modalCoverPages.textContent = book.pages;

    // 2. Details setup
    modalTextTitle.textContent = book.title;
    modalTextOriginal.textContent = book.originalTitle;
    modalTextAuthor.textContent = book.author;
    modalTextAuthorName.textContent = book.author;

    // 3. Tags container setup
    modalTagsContainer.innerHTML = "";
    
    // Genre Tag
    const genreTag = document.createElement("span");
    genreTag.className = "modal-tag accent";
    genreTag.textContent = book.genres.join(" / ");
    modalTagsContainer.appendChild(genreTag);

    // Atmosphere Tag
    const atmosphereTag = document.createElement("span");
    atmosphereTag.className = "modal-tag";
    atmosphereTag.textContent = book.atmospheres[0];
    modalTagsContainer.appendChild(atmosphereTag);

    // Style Tag
    const styleTag = document.createElement("span");
    styleTag.className = "modal-tag";
    styleTag.textContent = book.styles.join(" / ");
    modalTagsContainer.appendChild(styleTag);

    // Pages Tag
    const pageTag = document.createElement("span");
    pageTag.className = "modal-tag";
    pageTag.textContent = book.pages;
    modalTagsContainer.appendChild(pageTag);

    // 4. Content Warning (specifically for Norwegian Wood)
    if (book.id === 9 || book.title.includes("노르웨이")) {
      modalWarningAlert.style.display = "flex";
    } else {
      modalWarningAlert.style.display = "none";
    }

    // 5. Synopsis & Recommendation Reason
    modalTextDescription.textContent = book.description;
    modalTextRecommendation.textContent = book.recommendationReason;

    // 6. Author Biography lookup
    const authorDesc = window.AUTHORS_DATA[book.author] || "등록된 작가 정보가 없습니다.";
    modalTextAuthorDesc.textContent = authorDesc;

    // Show modal
    modalDetails.style.display = "flex";
    setTimeout(() => {
      modalDetails.classList.add("active");
      document.body.style.overflow = "hidden"; // Prevent background scrolling
    }, 10);
  }

  function closeModal() {
    modalDetails.classList.remove("active");
    setTimeout(() => {
      modalDetails.style.display = "none";
      document.body.style.overflow = ""; // Re-enable background scrolling
    }, 300);
  }
});
