# dheeraj

Reverse-engineering workspace.

## [rea/](rea/) — RE of pandexstoragesystems.com with REA

Full report: **[rea/REPORT.md](rea/REPORT.md)**

- Target: https://www.pandexstoragesystems.com (Laravel/PHP 8.2 on Hostinger hcdn, "Fennec" Bootstrap 4 template by Webclick India)
- Tooling: [REA (Reverse Engineer Anything)](https://github.com/morluto/rea) v7.2.0 offline workflows — `analyze-javascript-application`, `inspect-web-network-capture`, `compare-static-and-observed-endpoints`, `inspect-analysis-view`
- Evidence: `rea/evidence/` (captured bytes + `capture-manifest.json`), `rea/rea/outputs/` (canonical REA Evidence bundles), `rea/har/` (assembled HAR capture)
- Headline findings: production `custom.js` is truncated and fails to parse; six AJAX enquiry forms POST Laravel-CSRF'd `/enquiry`; hidden SEO link farm + thousands of programmatic location pages; pre-2024 WOW Slider site documented from the Wayback archive.
