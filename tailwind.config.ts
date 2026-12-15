/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "../iam-next-mongo/packages/ui/**/*.{ts,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                blue: { 400: "#2589FE", 500: "#0070F3", 600: "#2F6FEB" },
            },
            maxWidth: { 'content': '600px' },
            screens: {
                'portrait':  { 'raw': '(orientation: portrait)' },
                'landscape': { 'raw': '(orientation: landscape)' },
            },
        },
    },
    plugins: [require("@tailwindcss/forms")],
};
