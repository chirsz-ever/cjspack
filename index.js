#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Parse command line arguments
const args = process.argv.slice(2);
let files = [];
let entry = null;
let outfile = null;

for (let i = 0; i < args.length; i++) {
    if (args[i] === '--entry') {
        entry = args[++i];
    } else if (args[i] === '--outfile') {
        outfile = args[++i];
    } else {
        files.push(args[i]);
    }
}

files = [ ...new Set(files) ]; // Remove duplicates

// Validate
if (!entry) {
    console.error('Error: --entry is required');
    process.exit(1);
}

if (files.length === 0) {
    console.error('Error: no files specified');
    process.exit(1);
}

if (!files.includes(entry)) {
    console.error('Error: entry file "' + entry + '" is not in the file list');
    process.exit(1);
}

if (outfile) {
    const resolvedOutfile = path.resolve(outfile);
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (path.resolve(file) === resolvedOutfile) {
            // console.error('Error: output file "' + outfile + '" overlaps with input file "' + file + '"');
            // process.exit(1);
            console.warn('Warning: output file "' + outfile + '" overlaps with input file "' + file + '". It will be ignored.');
            files.splice(i, 1);
            break;
        }
    }
}

// Read template
const tmpl = fs.readFileSync(path.join(__dirname, 'tmpl.js'), 'utf-8');

// files:
// {
//     "aaa/b.js"(exports, require, module, __filename, __dirname) {
//         // ...
//     },
//     "bbb/c.js"(exports, require, module, __filename, __dirname) {
//         // ...
//     }
// };

// Generate files object literal
const fileEntries = files.map(file => {
    const content = fs.readFileSync(file, 'utf-8');
    const key = JSON.stringify(file);
    return '    ' + key + '(exports, require, module, __filename, __dirname) {\n' + content + '\n    }';
});

const filesObj = '{\n' + fileEntries.join(',\n') + '\n}';

// Replace placeholders
const result = tmpl
    .replace('"#files"', filesObj)
    .replace('"#index.js"', JSON.stringify('./' + path.relative('.', entry)));

// Output
if (outfile) {
    fs.writeFileSync(outfile, result);
} else {
    process.stdout.write(result);
}
