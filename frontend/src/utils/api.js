//C:\projects\Collab\frontend\src\utils\api.js
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export const fetchWithAuth = async (url, options = {}) => {
  let accessToken = localStorage.getItem("accessToken");

  const makeRequest = async (token) => {
    return fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  };

  let res = await makeRequest(accessToken);

  // 🔥 TOKEN EXPIRED → REFRESH
  if (res.status === 401) {
    const refreshToken = localStorage.getItem("refreshToken");

    const refreshRes = await fetch(`${API_URL}/api/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    });

    const data = await refreshRes.json();

    if (!data.accessToken) {
      localStorage.clear();
      window.location.href = "/";
      return;
    }

    // ✅ SAVE NEW TOKEN
    localStorage.setItem("accessToken", data.accessToken);

    // 🔁 RETRY ORIGINAL REQUEST
    res = await makeRequest(data.accessToken);
  }

  return res;
};
