document.addEventListener("DOMContentLoaded", () => {
  const searchButton = document.getElementById("search-btn");
  const usernameInput = document.getElementById("user-input");
  const loadingText = document.getElementById("loading-text");
  const easyProgressCircle = document.querySelector(".easy-progress");
  const mediumProgressCircle = document.querySelector(".medium-progress");
  const hardProgressCircle = document.querySelector(".hard-progress");
  const easyLabel = document.getElementById("easy-label");
  const mediumLabel = document.getElementById("medium-label");
  const hardLabel = document.getElementById("hard-label");
  const cardStatsContainer = document.querySelector(".stats-cards");

  function validateUsername(username) {
    if (username.trim() === "") {
      alert("Username should not be empty");
      return false;
    }
    const regex = /^[a-zA-Z0-9_-]{1,15}$/;
    const isMatching = regex.test(username);
    if (!isMatching) {
      alert("Invalid Username");
    }
    return isMatching;
  }

  async function fetchUserDetails(username) {
    try {
      loadingText.textContent = "Fetching data...";
      searchButton.disabled = true;

      const proxyUrl = "https://cors-anywhere.herokuapp.com/";
      const targetUrl = "https://leetcode.com/graphql/";

      const graphql = JSON.stringify({
        query: `
          query userSessionProgress($username: String!) {
            allQuestionsCount {
              difficulty
              count
            }
            matchedUser(username: $username) {
              submitStats {
                acSubmissionNum {
                  difficulty
                  count
                  submissions
                }
                totalSubmissionNum {
                  difficulty
                  count
                  submissions
                }
              }
            }
          }
        `,
        variables: { username: username },
      });

      const response = await fetch(proxyUrl + targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: graphql,
      });

      if (!response.ok) throw new Error("Failed to fetch user data");

      const data = await response.json();

      if (!data.data.matchedUser) {
        loadingText.textContent = "User not found!";
        return;
      }

      displayUserData(data);
      loadingText.textContent = "";
    } catch (error) {
      loadingText.textContent = "Error fetching data!";
    } finally {
      searchButton.disabled = false;
    }
  }

  function updateProgress(solved, total, label, circle) {
    const progressDegree = (solved / total) * 100;
    circle.style.setProperty("--progress-degree", `${progressDegree}%`);
    label.textContent = `${solved}/${total}`;
  }

  function displayUserData(data) {
    const allCounts = data.data.allQuestionsCount;
    const acCounts = data.data.matchedUser.submitStats.acSubmissionNum;
    const totalCounts = data.data.matchedUser.submitStats.totalSubmissionNum;

    updateProgress(acCounts[1].count, allCounts[1].count, easyLabel, easyProgressCircle);
    updateProgress(acCounts[2].count, allCounts[2].count, mediumLabel, mediumProgressCircle);
    updateProgress(acCounts[3].count, allCounts[3].count, hardLabel, hardProgressCircle);

    const cardsData = [
      { label: "Total Submissions", value: totalCounts[0].submissions },
      { label: "Easy Submissions", value: totalCounts[1].submissions },
      { label: "Medium Submissions", value: totalCounts[2].submissions },
      { label: "Hard Submissions", value: totalCounts[3].submissions },
    ];

    cardStatsContainer.innerHTML = cardsData
      .map(
        (card) => `
        <div class="card">
          <h4>${card.label}</h4>
          <p>${card.value}</p>
        </div>
      `
      )
      .join("");
  }

  searchButton.addEventListener("click", () => {
    const username = usernameInput.value;
    if (validateUsername(username)) {
      fetchUserDetails(username);
    }
  });
});
