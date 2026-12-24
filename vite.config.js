
import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
    server: {
        port: 5500
    },

    build: {
        rollupOptions: {
            input: {
                main: resolve(process.cwd(), "index.html"),
                login: resolve(process.cwd(), "login.html"),
                history: resolve(process.cwd(), "history.html"),
                report: resolve(process.cwd(), "report.html")
            }
        }
    }
});
