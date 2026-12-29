export default [
    {
        files: ["**/*.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "commonjs",
            globals: {
                Module: "readonly",
                config: "readonly",
                moment: "readonly",
                Log: "readonly",
                document: "readonly",
                console: "readonly",
                URL: "readonly",
                Promise: "readonly",
                setInterval: "readonly",
                clearInterval: "readonly"
            }
        },
        rules: {
            "no-undef": "error",
            "no-unused-vars": "warn",
            "semi": ["error", "always"],
            "quotes": ["error", "double"],
            "no-var": "error"
        }
    }
];
