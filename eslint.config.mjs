import tseslint from "typescript-eslint";
export default [
 {ignores:[".next/**","node_modules/**","test-results/**","playwright-report/**"]},
 {files:["**/*.{js,mjs,ts,tsx}"],languageOptions:{parser:tseslint.parser,parserOptions:{ecmaVersion:"latest",sourceType:"module",ecmaFeatures:{jsx:true}}},plugins:{"@typescript-eslint":tseslint.plugin},rules:{
  "no-debugger":"error","no-dupe-keys":"error","no-duplicate-imports":"error","no-unreachable":"error","no-unsafe-finally":"error","no-empty-pattern":"error","no-sparse-arrays":"error","no-constant-condition":["error",{checkLoops:false}],
  "@typescript-eslint/no-duplicate-enum-values":"error","@typescript-eslint/no-unsafe-declaration-merging":"error","@typescript-eslint/no-non-null-asserted-optional-chain":"error"
 }}
];
