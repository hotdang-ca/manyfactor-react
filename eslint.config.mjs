import js from '@eslint/js';
import globals from 'globals';

export default [
    { ignores: ['build/**', 'dist/**', 'coverage/**'] },
    {
        files: ['src/**/*.{js,jsx}', 'public/*.js', '*.mjs'],
        rules: js.configs.recommended.rules,
    },
    {
        files: ['src/**/*.{js,jsx}'],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
    },
    {
        files: ['src/**/*.jsx'],
        rules: {
            'no-unused-vars': ['error', { varsIgnorePattern: '^React$', argsIgnorePattern: '^(_|result|response)$', caughtErrorsIgnorePattern: '^_' }],
        },
    },
    {
        files: ['src/components/Authentication/Authentication.jsx', 'src/components/Redirects/RedirectsScreen.jsx'],
        rules: { 'no-case-declarations': 'off' },
    },
    { files: ['src/components/UserProfile/FactorsScreen.jsx'], rules: { 'no-empty': 'off' } },
    { files: ['public/*.js'], languageOptions: { globals: globals.serviceworker } },
    { files: ['*.mjs'], languageOptions: { globals: globals.node } },
];
