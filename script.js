// 1. Sample Student Dataset (Matching Section 1, 5 & 7)
const initialStudents = [
    {
        id: 101,
        name: "Nusrat Jahan",
        dept: "English Dept. • WUB",
        teach: "English, Spoken English",
        learn: "Web Development, HTML, CSS"
    },
    {
        id: 102,
        name: "Tanvir Ahmed",
        dept: "CSE Dept. • WUB",
        teach: "Web Development, HTML, CSS",
        learn: "English, Speaking"
    },
    {
        id: 103,
        name: "Sajid Hasan",
        dept: "Multimedia & Design",
        teach: "Graphic Design, Video Editing",
        learn: "Programming, Python"
    },
    {
        id: 104,
        name: "Farhana Akter",
        dept: "Mathematics Student",
        teach: "Mathematics, Calculus",
        learn: "Web Development, CSS"
    },
    {
        id: 105,
        name: "Rafiul Islam",
        dept: "CSE Dept. • WUB",
        teach: "Programming, Python, C",
        learn: "Graphic Design, Video Editing"
    },
    {
        id: 106,
        name: "Maliha Chowdhury",
        dept: "Creative Arts",
        teach: "Video Editing, Graphic Design",
        learn: "English, Mathematics"
    }
];

// Browser-based storage (Section 7)
let students = JSON.parse(localStorage.getItem("skillswap_bd_students")) || initialStudents;
let sentRequests = JSON.parse(localStorage.getItem("skillswap_bd_requests")) || [];

// DOM Elements
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navLinks = document.getElementById("navLinks");
const skillSearchInput = document.getElementById("skillSearchInput");
const skillCards = document.querySelectorAll(".skill-card");
const skillForm = document.getElementById("skillForm");
const showAllBtn = document.getElementById("showAllBtn");
const matchResults = document.getElementById("matchResults");
const matchHeading = document.getElementById("matchHeading");
const matchSubheading = document.getElementById("matchSubheading");

// Modal Elements
const requestModal = document.getElementById("requestModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const requestForm = document.getElementById("requestForm");
const modalPartnerSummary = document.getElementById("modalPartnerSummary");
const requestNote = document.getElementById("requestNote");
let selectedPartnerId = null;

// Mobile Menu Toggle
mobileMenuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});

// 2. Skill Searching Feature (Section 7)
skillSearchInput.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase().trim();
    skillCards.forEach(card => {
        const content = card.innerText.toLowerCase();
        card.style.display = content.includes(query) ? "block" : "none";
    });
});

// Clicking a Skill Card pre-fills "Skill You Want to Learn"
skillCards.forEach(card => {
    card.addEventListener("click", () => {
        const skillName = card.getAttribute("data-skill");
        document.getElementById("learnSkill").value = skillName;
        document.getElementById("add-skill").scrollIntoView({ behavior: "smooth" });
        document.getElementById("userName").focus();
    });
});

// 3. Skill Matching Logic (Section 6.4)
skillForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("userName").value.trim();
    const dept = document.getElementById("userDept").value.trim() || "Student • WUB";
    const teach = document.getElementById("teachSkill").value.trim();
    const learn = document.getElementById("learnSkill").value.trim();

    const matches = compareSkills(teach, learn);

    // Save user's entry to localStorage
    const newProfile = {
        id: Date.now(),
        name,
        dept,
        teach,
        learn
    };
    students.unshift(newProfile);
    localStorage.setItem("skillswap_bd_students", JSON.stringify(students));

    matchHeading.innerText = `Skill Exchange Matches for ${name}`;
    matchSubheading.innerText = `Showing partners who can teach "${learn}" or want to learn "${teach}".`;

    renderPartnerCards(matches, true);
    document.getElementById("matches").scrollIntoView({ behavior: "smooth" });
});

showAllBtn.addEventListener("click", () => {
    matchHeading.innerText = "Available Learning Partners";
    matchSubheading.innerText = "Explore all students with complementary teaching and learning preferences.";
    renderPartnerCards(students, false);
    document.getElementById("matches").scrollIntoView({ behavior: "smooth" });
});

function compareSkills(userTeach, userLearn) {
    const teachTerms = userTeach.toLowerCase().split(",").map(s => s.trim()).filter(Boolean);
    const learnTerms = userLearn.toLowerCase().split(",").map(s => s.trim()).filter(Boolean);

    return students
        .map(student => {
            const sTeach = student.teach.toLowerCase();
            const sLearn = student.learn.toLowerCase();

            const canTeachMe = learnTerms.some(term => sTeach.includes(term));
            const wantsMySkill = teachTerms.some(term => sLearn.includes(term));

            let matchScore = 0;
            if (canTeachMe && wantsMySkill) matchScore = 2; // Mutual Swap Match
            else if (canTeachMe || wantsMySkill) matchScore = 1; // Complementary Match

            return { ...student, matchScore };
        })
        .filter(student => student.matchScore > 0)
        .sort((a, b) => b.matchScore - a.matchScore);
}

// Render Partner Cards
function renderPartnerCards(list, isMatchView) {
    matchResults.innerHTML = "";

    if (list.length === 0) {
        matchResults.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e1;">
                <h3>No exact match found right now!</h3>
                <p style="color: #64748b; margin-top: 0.4rem;">Your profile has been added to SkillSwap BD so other students can connect with you.</p>
            </div>
        `;
        return;
    }

    list.forEach(student => {
        const initials = student.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
        const alreadySent = sentRequests.includes(student.id);

        let badgeMarkup = `<span class="badge-match badge-partial">Skill Partner</span>`;
        if (isMatchView && student.matchScore === 2) {
            badgeMarkup = `<span class="badge-match badge-mutual">★ Mutual Swap Match</span>`;
        } else if (isMatchView && student.matchScore === 1) {
            badgeMarkup = `<span class="badge-match badge-partial">Complementary Match</span>`;
        }

        const card = document.createElement("div");
        card.className = "match-card";
        card.innerHTML = `
            <div>
                <div class="match-top">
                    <div class="user-info">
                        <div class="avatar">${initials}</div>
                        <div>
                            <h3>${student.name}</h3>
                            <span>${student.dept}</span>
                        </div>
                    </div>
                    ${badgeMarkup}
                </div>
                <div class="skill-summary">
                    <p><strong>Can Teach:</strong> ${student.teach}</p>
                    <p><strong>Wants to Learn:</strong> ${student.learn}</p>
                </div>
            </div>
            <button class="request-btn ${alreadySent ? "sent" : ""}" 
                    onclick="openRequestModal(${student.id}, '${student.name}', '${student.teach}')"
                    ${alreadySent ? "disabled" : ""}>
                ${alreadySent ? "✓ Request Sent" : "Send Learning Partner Request"}
            </button>
        `;
        matchResults.appendChild(card);
    });
}

// 4. Learning Partner Request Demonstration (Section 6.5)
function openRequestModal(id, name, teachSkill) {
    selectedPartnerId = id;
    modalPartnerSummary.innerText = `Connect with ${name} (Can teach: ${teachSkill}) to exchange skills.`;
    requestNote.value = `Hi ${name}! I would love to learn ${teachSkill} from you on SkillSwap BD and share my skills in return.`;
    requestModal.style.display = "flex";
}

closeModalBtn.addEventListener("click", () => {
    requestModal.style.display = "none";
});

window.addEventListener("click", (e) => {
    if (e.target === requestModal) {
        requestModal.style.display = "none";
    }
});

requestForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (selectedPartnerId && !sentRequests.includes(selectedPartnerId)) {
        sentRequests.push(selectedPartnerId);
        localStorage.setItem("skillswap_bd_requests", JSON.stringify(sentRequests));
    }
    requestModal.style.display = "none";
    renderPartnerCards(students, false);
});

// Initial Load
renderPartnerCards(students, false);