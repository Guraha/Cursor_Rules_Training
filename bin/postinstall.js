#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const projectRoot = process.env.INIT_CWD || process.cwd();
const packageDir = path.dirname(__dirname);

console.log('🚀 Installing company AI rules...\n');

// Files/folders to copy
const copyItems = [
  { src: '.cursor', dest: '.cursor' },
  { src: 'docs', dest: 'docs' }
];

// Copy function
function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  
  if (fs.statSync(src).isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    fs.readdirSync(src).forEach(child => {
      copyRecursive(path.join(src, child), path.join(dest, child));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

// Copy files to project root
copyItems.forEach(item => {
  const srcPath = path.join(packageDir, item.src);
  const destPath = path.join(projectRoot, item.dest);
  
  if (fs.existsSync(srcPath)) {
    if (!fs.existsSync(destPath)) {
      copyRecursive(srcPath, destPath);
      console.log(`✅ Copied ${item.src} to project`);
    } else {
      // Merge: copy files that don't exist in destination
      if (fs.statSync(srcPath).isDirectory()) {
        copyRecursive(srcPath, destPath);
        console.log(`✅ Merged ${item.src} with existing folder`);
      } else {
        console.log(`⏭️  Skipped ${item.src} (already exists)`);
      }
    }
  }
});

// Update .gitignore
const gitignorePath = path.join(projectRoot, '.gitignore');
const gitignoreEntries = [
  '',
  '# Company AI rules (auto-generated)',
  '.cursor/',
  '.cursor/rules/_*.mdc'
];

let gitignoreContent = '';
if (fs.existsSync(gitignorePath)) {
  gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
}

const newEntries = gitignoreEntries.filter(entry => 
  entry === '' || !gitignoreContent.includes(entry.trim())
);

if (newEntries.length > 1) {
  fs.appendFileSync(gitignorePath, newEntries.join('\n') + '\n');
  console.log('✅ Updated .gitignore');
}

// Run apply-rules.sh equivalent logic
console.log('\n📦 Applying cursor rules...\n');

// Create .cursor/rules directory
const cursorRulesDir = path.join(projectRoot, '.cursor', 'rules');
fs.mkdirSync(cursorRulesDir, { recursive: true });

// Copy rule files from package
const srcRulesDir = path.join(packageDir, '.cursor', 'rules');
if (fs.existsSync(srcRulesDir)) {
  fs.readdirSync(srcRulesDir).forEach(file => {
    if (file.endsWith('.mdc')) {
      const srcFile = path.join(srcRulesDir, file);
      const destFile = path.join(cursorRulesDir, file);
      if (!fs.existsSync(destFile)) {
        fs.copyFileSync(srcFile, destFile);
        console.log(`  ✅ Copied rule: ${file}`);
      }
    }
  });
}

// Create docs directory and workflow documentation
const docsDir = path.join(projectRoot, 'docs');
fs.mkdirSync(docsDir, { recursive: true });

const workflowDocsPath = path.join(docsDir, 'workflow-rules.md');
if (!fs.existsSync(workflowDocsPath)) {
  const workflowContent = `# Cursor Workflow Rules

This project has been updated to use company AI rules.

> **Note**: This can be safely re-run at any time to update the template rules to their latest versions. It will not impact or overwrite any custom rules you've created.

## Core Features

- Automated rule generation
- Standardized documentation formats
- AI behavior control and optimization
- Flexible workflow integration options

## Workflow Integration Options

### Automatic Rule Application (Recommended)
The core workflow rules are automatically installed in \`.cursor/rules/\`:
- \`901-prd.mdc\` - Product Requirements Document standards
- \`902-arch.mdc\` - Architecture documentation standards
- \`903-story.mdc\` - User story standards
- \`801-workflow-agile.mdc\` - Complete Agile workflow (optional)

These rules are automatically applied when working with corresponding file types.

## Getting Started

1. Review the installed rules in \`.cursor/rules/\`
2. Start using the AI with confidence!
`;
  fs.writeFileSync(workflowDocsPath, workflowContent);
  console.log('✅ Created docs/workflow-rules.md');
}

// Update .cursorignore
const cursorignorePath = path.join(projectRoot, '.cursorignore');
const cursorignoreEntry = '# Node modules\nnode_modules/';

let cursorignoreContent = '';
if (fs.existsSync(cursorignorePath)) {
  cursorignoreContent = fs.readFileSync(cursorignorePath, 'utf8');
}

if (!cursorignoreContent.includes('node_modules')) {
  fs.appendFileSync(cursorignorePath, (cursorignoreContent ? '\n' : '') + cursorignoreEntry + '\n');
  console.log('✅ Updated .cursorignore');
}

console.log('\n✨ Installation Complete!');
console.log('📁 Core rules: .cursor/rules/');
console.log('📄 Documentation: docs/workflow-rules.md');
console.log('🔒 Updated .gitignore and .cursorignore');
console.log('\n💡 Run `npx company-rules-init` to reinitialize at any time.');
