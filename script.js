
const searchInput = document.getElementById("searchInput");
const remoteOnly = document.getElementById("remoteOnly");
const minStipend = document.getElementById("minStipend");

const resultCount = document.getElementById("resultCount");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const retryBtn = document.getElementById("retryBtn");

const emptyState = document.getElementById("emptyState");
const clearFilters = document.getElementById("clearFilters");
const jobList = document.getElementById("jobList");

let internships = [];


async function fetchInternships() {
    loading.hidden = false;
    error.hidden = true;
    emptyState.hidden = true;
    jobList.innerHTML = "";

    resultCount.textContent = "Loading internships...";

    retryBtn.disabled = true;

    try {
        const response = await fetch("./internships.json");

        if (!response.ok) {
            throw new Error("Failed to fetch internships");
        }

        const data = await response.json();

        internships = data;

        loading.hidden = true;

        filterInternships();

    } catch (err) {
        loading.hidden = true;
        error.hidden = false;

        resultCount.textContent = "Unable to load internships.";

        console.error(err);

    } finally {
        retryBtn.disabled = false;
    }
}


function displayInternships(jobs) {
    jobList.innerHTML = "";

    resultCount.textContent = `${jobs.length} internships found`;

    if (jobs.length === 0) {
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;

    jobs.forEach(function(job) {
        const card = document.createElement("article");
        card.className = "job-card";

        const stipendText = job.stipend === null
            ? "Stipend not stated"
            : `₹${job.stipend.toLocaleString("en-IN")} a month`;

        card.innerHTML = `
            <h3>${job.title}</h3>

            <p>
                <strong>Company:</strong>
                ${job.company}
            </p>

            <p>
                <strong>City:</strong>
                ${job.city}
            </p>

            <p>
                <strong>Stipend:</strong>
                ${stipendText}
            </p>

            <p>
                <strong>Skills:</strong>
                ${job.skills.join(", ")}
            </p>

            ${job.remote
                ? '<span class="remote-tag">Remote</span>'
                : ""
            }
        `;

        jobList.appendChild(card);
    });
}


function filterInternships() {
    const searchValue = searchInput.value.toLowerCase().trim();

    const remoteValue = remoteOnly.checked;

    const stipendValue = Number(minStipend.value);

    const filteredJobs = internships.filter(function(job) {

        const titleMatch = job.title
            .toLowerCase()
            .includes(searchValue);

        const skillMatch = job.skills.some(function(skill) {
            return skill.toLowerCase().includes(searchValue);
        });

        const searchMatch = titleMatch || skillMatch;

        const remoteMatch =
            !remoteValue || job.remote === true;

        const stipendMatch =
            stipendValue === 0 ||
            (job.stipend !== null && job.stipend >= stipendValue);

        return searchMatch && remoteMatch && stipendMatch;
    });

    displayInternships(filteredJobs);
}


searchInput.addEventListener("input", filterInternships);

remoteOnly.addEventListener("change", filterInternships);

minStipend.addEventListener("change", filterInternships);


clearFilters.addEventListener("click", function() {
    searchInput.value = "";
    remoteOnly.checked = false;
    minStipend.value = "0";

    filterInternships();
});


retryBtn.addEventListener("click", fetchInternships);
 
fetchInternships();
