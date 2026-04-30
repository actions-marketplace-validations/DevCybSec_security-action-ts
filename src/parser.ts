import * as core from '@actions/core';

// Definimos la interfaz que coincida exactamente con el JSON de Go
interface SecurityFinding {
    file_path: string;
    findings: string[];
}

interface ScanReport {
    scanned_path: string;
    total_found: number;
    duration: string;
    results: SecurityFinding[];
}

export function parseAndAnnotate(jsonOutput: string): number {
    try {
        const report: ScanReport = JSON.parse(jsonOutput);

        if (report.total_found === 0) {
            core.info("No security issues found.");
            return 0;
        }

        core.startGroup(`Scan Report: ${report.total_found} findings found`);

        for (const fileResult of report.results) {
            for (const finding of fileResult.findings) {

                // Extraemos información básica del string del hallazgo
                // En una fase más avanzada, Go podría enviarnos la línea/columna por separado
                const isCritical = finding.includes('CRITICAL') || finding.includes('7.');

                const annotationProperties: core.AnnotationProperties = {
                    title: isCritical ? " Critical Security Finding" : " Security Warning",
                    file: fileResult.file_path,
                    // Por ahora Go nos da la ruta, pero podríamos extenderlo
                    // para que nos dé startLine, endLine, etc.
                };

                if (isCritical) {
                    core.error(finding, annotationProperties);
                } else {
                    core.warning(finding, annotationProperties);
                }
            }
        }

        core.endGroup();
        return report.total_found;

    } catch (error) {
        throw new Error(`Failed to parse scanner output: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}