import { exit } from 'node:process';
import { runQrTests } from './qrTests';

const report = runQrTests();
for (const result of report.results) console.log((result.passed ? 'PASS' : 'FAIL') + ' — ' + result.name);
console.log('\n' + report.results.filter(result => result.passed).length + '/' + report.results.length + ' tests passed.');
if (!report.allPassed) exit(1);
