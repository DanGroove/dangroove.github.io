// Repeat the pager proof after the layer's arrival transform has ended.
import{spawnSync}from'node:child_process';
const r=spawnSync(process.execPath,['tools/part2m-labels.mjs'],{env:{...process.env,TAG:'labels-final'},stdio:'inherit'});process.exitCode=r.status||0;
