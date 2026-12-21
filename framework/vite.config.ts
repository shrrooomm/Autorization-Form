import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { mockAuthApi } from "./mocks/authApi";

export default defineConfig({
    plugins: [react(), mockAuthApi()],
});
