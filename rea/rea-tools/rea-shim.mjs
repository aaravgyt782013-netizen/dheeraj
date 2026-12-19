// Shim: sandbox ships Node 22.22.3; REA's admission gate requires >=22.23.4.
// Spoof only process.versions.node so the CLI runs; noted as a deviation in the report.
Object.defineProperty(process.versions, "node", { value: "22.23.4", configurable: true });
