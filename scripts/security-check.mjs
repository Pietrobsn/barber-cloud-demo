import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const ignoredDirectories = new Set([".git", "node_modules", "dist", "build", "coverage", ".cache"]);
const textExtensions = new Set([".css", ".html", ".js", ".json", ".md", ".mjs", ".svg", ""]);
const allowedEmailDomains = new Set(["barbercloud.local", "exemplo.local", "example.com", "example.test"]);

const highRiskRules = [
  { label: "URL de backend externo", pattern: /https:\/\/[a-z0-9-]{12,}\.(?:supabase\.co|firebaseio\.com)/gi },
  { label: "token JWT", pattern: /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/g },
  { label: "chave publica ou privada conhecida", pattern: /(?:sb_(?:publishable|secret)_[A-Za-z0-9_-]{15,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9_-]{20,})/g },
  { label: "segredo atribuido", pattern: /\b(?:apiKey|api_key|secret|access_token|service_role)\b\s*[:=]\s*["'][^"']{8,}["']/gi },
  { label: "CPF formatado", pattern: /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g },
  { label: "CNPJ formatado", pattern: /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g },
  { label: "link de mensageria com numero", pattern: /(?:wa\.me|api\.whatsapp\.com)\/[^\s"']*\d{8,}/gi }
];

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (ignoredDirectories.has(entry.name)) continue;
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(fullPath));
    else if (textExtensions.has(extname(entry.name))) files.push(fullPath);
  }
  return files;
}

const files = await collectFiles(root);
const findings = [];

for (const file of files) {
  const content = await readFile(file, "utf8");
  const fileName = relative(root, file).replaceAll("\\", "/");

  for (const rule of highRiskRules) {
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(content)) findings.push(`${fileName}: ${rule.label}`);
  }

  for (const match of content.matchAll(/\b[A-Z0-9._%+-]+@([A-Z0-9.-]+\.[A-Z]{2,})\b/gi)) {
    if (!allowedEmailDomains.has(match[1].toLowerCase())) {
      findings.push(`${fileName}: email fora dos dominios reservados para a demo`);
    }
  }
}

if (findings.length) {
  console.error("A verificacao encontrou padroes que precisam de revisao:");
  for (const finding of [...new Set(findings)]) console.error(`- ${finding}`);
  process.exitCode = 1;
} else {
  console.log(`Security check aprovado: ${files.length} arquivos de texto analisados.`);
}
