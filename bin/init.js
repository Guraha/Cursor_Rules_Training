#!/usr/bin/env node

// Manual re-initialization script
process.env.INIT_CWD = process.cwd();
require('./postinstall.js');
