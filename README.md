# GitHub Action: Entropy Key Scanner

**Overview**
A GitHub Action that automatically scans your repository for leaked secrets and high-entropy strings during your CI/CD pipeline. It wraps the Entropy Key Scanner core engine for seamless integration with GitHub Runners.

**Usage**
Add the following step to your .github/workflows/main.yml:

```yaml
steps:
  - uses: actions/checkout@v4
  - name: Run Entropy Scanner
    uses: DevCybSec/entropy-key-scanner-action@v1
    with:
      path: '.'
      language: 'en'
      fail-on-findings: 'true'
```

**Inputs**
* path: The directory to scan. Default is '.'.
* workers: Number of parallel workers. Default is '4'.
* language: Output language (en, es). Default is 'en'.
* fail-on-findings: If true, it will exit with an error code if secrets are found.

**How it works**
1. Installer: Detects the runner's OS and downloads the appropriate binary from the core engine releases.
2. Execution: Runs the scan across the specified path.
3. Annotations: Automatically creates GitHub Annotations in the "Files Changed" tab, highlighting the exact location of the findings.