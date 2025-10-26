import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

axios.defaults.baseURL = API_BASE;
axios.defaults.withCredentials = true;

export default axios;
