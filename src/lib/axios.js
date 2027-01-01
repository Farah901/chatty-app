import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: `${import.meta.env.MODE === "development" ? "http://localhost:5001" : "https://chatty-app-api-zysn.vercel.app"}/api`,
  withCredentials: true,
});

