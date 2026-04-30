import * as core from '@actions/core';
import * as exec from '@actions/exec';
import { installScanner } from "./installer.js";
import { parseAndAnnotate } from "./parser.js";

async function run(): Promise<void> {
    try {
        const version = "v1.0.0"; // Esto podría venir de un input
        const path = core.getInput('path');
        const lang = core.getInput('language');
        const failOnFindings = core.getInput('fail-on-findings') === 'true';

        // 1. Instalar el binario (Proyecto A)
        const binaryPath = await installScanner(version);

        // 2. Ejecutar el scanner y capturar la salida
        let jsonOutput = '';
        const options: exec.ExecOptions = {
            listeners: {
                stdout: (data: Buffer) => {
                    jsonOutput += data.toString();
                }
            },
            silent: true // No ensuciamos el log principal, ya que el parser lo hará
        };

        const args = ['-json', `-lang=${lang}`, path];
        await exec.exec(binaryPath, args, options);

        // 3. Parsear y anotar
        const totalFound = parseAndAnnotate(jsonOutput);

        // 4. Decidir si el build falla
        if (totalFound > 0 && failOnFindings) {
            core.setFailed(`Scan failed with ${totalFound} security findings.`);
        }

    } catch (error) {
        if (error instanceof Error) core.setFailed(`Action failed: ${error.message}`);
    }
}

run();