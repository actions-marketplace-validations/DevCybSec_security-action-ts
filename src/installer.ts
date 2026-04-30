import * as os from 'os';
import * as path from 'path';
import * as core from '@actions/core';
import * as tc from '@actions/tool-cache';
import * as exec from '@actions/exec';

export async function installScanner(version: string): Promise<string> {
    const platform = os.platform(); // 'linux', 'darwin', 'win32'
    const arch = os.arch();         // 'x64', 'arm64'
    const binaryName = platform === 'win32' ? 'entropy-key-scanner.exe' : 'entropy-key-scanner';

    core.info(`Identifying system: ${platform} ${arch}`);

    // 1. Construir el nombre del asset y la URL completa
    const assetName = getAssetName(platform, arch);
    // IMPORTANTE: La URL debe incluir la versión y el nombre del asset
    const downloadUrl = `https://github.com/DevCybSec/entropy-key-scanner/releases/download/${version}/${assetName}`;

    core.info(`Preparing to download from: ${downloadUrl}`);

    // 2. Verificar si ya está en el cache del Runner usando el nuevo nombre
    let cachedPath = tc.find('entropy-key-scanner', version, arch);

    if (cachedPath) {
        core.info(`Found in cache: ${cachedPath}`);
    } else {
        // 3. Descargar el binario
        const downloadPath = await tc.downloadTool(downloadUrl);

        // 4. Dar permisos de ejecución (Crucial para Linux/macOS)
        if (platform !== 'win32') {
            await exec.exec('chmod', ['+x', downloadPath]);
        }

        // 5. Guardar en el cache
        cachedPath = await tc.cacheFile(
            downloadPath,
            binaryName,            // Nombre del archivo dentro del cache
            'entropy-key-scanner', // Nombre de la herramienta para tc.find
            version,
            arch
        );
    }

    // Retornamos la ruta completa al binario listo para ejecutar
    return path.join(cachedPath, binaryName);
}

function getAssetName(platform: string, arch: string): string {
    // Mapeo de nombres para coincidir con lo que genera Go en el Release
    let goOS = platform === 'win32' ? 'windows' : platform === 'darwin' ? 'darwin' : 'linux';
    let goArch = arch === 'x64' ? 'amd64' : 'arm64';

    const extension = platform === 'win32' ? '.exe' : '';
    // Este nombre DEBE coincidir con el que pusiste en el workflow de Go (.github/workflows/release.yml)
    return `entropy-key-scanner-${goOS}-${goArch}${extension}`;
}