#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const Terser = require('terser');

// Define files to minify
const filesToMinify = [
    {
        input: path.join(__dirname, '../public/js/embed.js'),
        output: path.join(__dirname, '../public/js/embed.min.js'),
    },
];

async function minifyFiles() {
    try {
        for (const file of filesToMinify) {
            const code = fs.readFileSync(file.input, 'utf8');
            console.log(`Minifying ${file.input}...`);

            const result = await Terser.minify(code, {
                compress: {
                    dead_code: true,
                    drop_console: false,
                },
                mangle: true,
                output: {
                    comments: false,
                },
            });

            if (result.error) {
                console.error(`Error minifying ${file.input}:`, result.error);
                process.exit(1);
            }

            fs.writeFileSync(file.output, result.code);
            const originalSize = Buffer.byteLength(code);
            const minifiedSize = Buffer.byteLength(result.code);
            const savings = (((originalSize - minifiedSize) / originalSize) * 100).toFixed(2);

            console.log(`✓ Minified to ${file.output}`);
            console.log(`  Original: ${originalSize} bytes | Minified: ${minifiedSize} bytes (${savings}% reduction)`);
        }

        console.log('\nAll files minified successfully!');
    } catch (error) {
        console.error('Minification failed:', error);
        process.exit(1);
    }
}

minifyFiles();
