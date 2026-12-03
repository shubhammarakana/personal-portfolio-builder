import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SERVER_BASE_URL = API_BASE_URL.replace(/\/api$/, "");
const DEFAULT_PHOTO = `${import.meta.env.BASE_URL}images/profile.jpg`;

export function getPhotoSrc(photoUrl) {
  if (!photoUrl || photoUrl === "/images/profile.jpg") {
    return DEFAULT_PHOTO;
  }
  if (photoUrl.startsWith("/uploads/")) {
    return SERVER_BASE_URL + photoUrl;
  }
  return photoUrl;
}

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("adminToken");
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

export async function getProfile() {
  const response = await api.get("/profile");
  return response.data;
}

export async function getProjects() {
  const response = await api.get("/projects");
  return response.data;
}

export async function getEducation() {
  const response = await api.get("/education");
  return response.data;
}

export async function loginAdmin(email, password) {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
}

export async function verifyAdmin() {
  const response = await api.get("/auth/verify");
  return response.data;
}

export async function updateAdminEmail(emailData) {
  const response = await api.put("/auth/update-email", emailData);
  return response.data;
}

export async function changeAdminPassword(passwordData) {
  const response = await api.put("/auth/change-password", passwordData);
  return response.data;
}

export async function updateProfile(profileData) {
  const response = await api.put("/profile", profileData);
  return response.data;
}

export async function createProject(projectData) {
  const response = await api.post("/projects", projectData);
  return response.data;
}

export async function updateProject(id, projectData) {
  const response = await api.put("/projects/" + id, projectData);
  return response.data;
}

export async function deleteProject(id) {
  const response = await api.delete("/projects/" + id);
  return response.data;
}

export async function createEducation(educationData) {
  const response = await api.post("/education", educationData);
  return response.data;
}

export async function updateEducation(id, educationData) {
  const response = await api.put("/education/" + id, educationData);
  return response.data;
}

export async function deleteEducation(id) {
  const response = await api.delete("/education/" + id);
  return response.data;
}

export default api;
