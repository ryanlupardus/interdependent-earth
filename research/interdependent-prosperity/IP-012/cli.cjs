'use strict';
const e=require('./engine.cjs'),h=require('./host.cjs');const arg=process.argv[2];if(arg==='archive')console.log(JSON.stringify(e.bridge(e.loadArchive(h.read,h.blobHash)),null,2));else if(arg==='demo')console.log(JSON.stringify(e.assess(e.fixture()),null,2));else {console.error('Usage: node cli.cjs archive | demo');process.exitCode=2;}
