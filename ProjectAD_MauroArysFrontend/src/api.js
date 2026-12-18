const API_URL = "http://localhost:5064";

async function readError(response) {
  if (response.status === 401) {
    return "Je bent niet ingelogd of je sessie is verlopen. Log opnieuw in.";
  }

  if (response.status === 403) {
    return "Je hebt hier geen rechten voor.";
  }

  let data = null;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }

  // Validatiefouten van de API: { errors: { Veld: ["melding"] } }
  if (data && data.errors) {
    return Object.values(data.errors).flat().join(" ");
  }

  // Fouten die de API met Problem(...) teruggeeft: { title: "melding" }
  if (data && data.title) {
    return data.title;
  }

  return "Er ging iets mis (status " + response.status + ").";
}

async function request(method, path, body) {
  const headers = {};

  if (body) {
    headers["Content-Type"] = "application/json";
  }

  const token = localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  let response;
  try {
    response = await fetch(API_URL + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error("De server is niet bereikbaar. Draait de API?");
  }

  if (!response.ok) {
    const error = new Error(await readError(response));
    error.status = response.status;
    throw error;
  }

  // 204 No Content of een leeg antwoord: er is niets om uit te lezen
  const text = await response.text();
  if (text === "") {
    return null;
  }

  return JSON.parse(text);
}

export function apiGet(path) {
  return request("GET", path);
}

export function apiPost(path, body) {
  return request("POST", path, body);
}

export function apiPut(path, body) {
  return request("PUT", path, body);
}

export function apiDelete(path) {
  return request("DELETE", path);
}
