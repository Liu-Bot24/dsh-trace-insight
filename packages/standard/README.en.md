# Trace Insight — Patch-free Sidebar

Review DeepSeek Harness sessions in a right sidebar. Use **解读** in the session header to open or close it and drag its left edge to resize. This edition uses standard DSH plugin interfaces, does not modify DSH installation files, and requires no other sidebar framework.

[中文](README.md)

## Features

- **Review**: browse tool outcomes, rule-based findings, and model analyses over time.
- **Overview**: summarize execution stages, tools, and issues, then open the related records.
- **Compare**: compare two model analyses of the same trajectory range.
- **Settings and export**: select an independent analysis model, save global or session settings, and export analysis history or explicitly confirmed raw trajectories.

Rule-based analysis runs locally without model calls. Model analysis uses a provider configured in DSH and runs only when requested manually or when enabled automatic-analysis conditions are met. The plugin does not modify the session being analyzed.

After automatic analysis pauses, use **手动重试** beside the notice to review the failed segment's model and expected usage in place. Longer backfills show the total expected usage and batch count before confirmation, then continue through batches automatically within each batch's call and input-character limits. A call failure or cancellation stops the remainder without discarding completed progress.

The **Enable trajectory analysis** switch at the top of the sidebar controls model analysis for every session on this device. Changes save immediately and survive restarts. Turning it off blocks automatic, provisional, and manual model calls, cancels queued analysis, and attempts to abort active requests. Requests already sent to a provider may still be billed. History, local rule results, model selection, and automatic policies are preserved. Enabling it again resumes the existing policies.

DSH session format upgrades can change event coordinates. If saved analyses and the current log use different formats, the plugin blocks analysis and evidence lookup instead of resolving stale references. This version does not automatically migrate existing analysis coordinates. Preserve the original records and verify both session and analysis-reference migration before upgrading DSH.

## Install

Download `dsh-plugin-trace-insight-1.7.1.tgz` and `SHA256SUMS.txt` from [Release 1.7.1](https://github.com/Liu-Bot24/dsh-trace-insight/releases/tag/standard-v1.7.1). Check the SHA-256 digest and keep the archive in a permanent folder. Run the appropriate command below from that folder or pass the full path. Use the release archive, not the source ZIP or the legacy root installer.

### DSH Web

Supported versions are `0.2.1-rc.2`, `0.2.2-rc.5`, `0.3.0-rc.4`, `0.3.0-rc.5` and `0.4.0-rc.1`. For DSH Tunnel, run the command **on the machine hosting DSH Web**, with the same user and `DSH_HOME` as the Web service.

The npm CLI needs `pnpm` on PATH. Use the Node.js version required by your DSH release. The listed 0.3 and 0.4 builds require `^24.22.3 || >=26.13.1`.

```shell
dsh plugin --profile web add ./dsh-plugin-trace-insight-1.7.1.tgz
```

Restart DSH Web. If you use npx, replace `dsh` with `npx --yes --package=@deepseek-ai/dsh@0.4.0-rc.1 dsh`, matching the version to your running host.

### Official Desktop

Supported on DeepSeek Harness Desktop `0.3.0-rc.5` and `0.4.0-rc.1` for Windows. Desktop uses the Web renderer and a separate `desktop` profile. Installing in `web` does not enable it in Desktop. Other desktop wrappers have not been verified.

Open Desktop once to initialize its profile, then fully quit it. Use the [command bundled with Desktop](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/README.md#bundled-command-runtime). The npm CLI cannot manage the Desktop profile.

```shell
dsh plugin --profile desktop add ./dsh-plugin-trace-insight-1.7.1.tgz
```

If `dsh` resolves to the npm CLI, use PowerShell in the archive folder. Adjust the installation path if needed.

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add ./dsh-plugin-trace-insight-1.7.1.tgz
```

Reopen Desktop. An independent Electron window was not part of the compatibility check. The bundled Desktop Host and the sidebar it serves were verified with an isolated profile.

### Check the installation

Open a session and click **解读** in the header. Drag the sidebar edge or focus it and use the arrow keys to resize. On narrow windows, press Escape to close the drawer. Rule analysis works without a model. For model analysis select a model under **设置 → 模型与自动策略** and save it.

- **Missing button** — Check the host version and the selected profile. Unsupported versions may skip the plugin. Avoid forcing a version override.
- **`cannot get property "webServer" without inject`** — Reinstall the complete standard archive in that profile. On DSH 0.2 the package declares both `webStartup` and `webServer` for `connection`. Check whether a profile patch overrides `connection.inject`. If it persists, report the DSH distribution, version, plugin version, install command and redacted error lines. Omit credentials and session data.

## Update and uninstall

Repeat the corresponding add command with the new archive. To uninstall, run only the matching command with the same CLI. Fully quit Desktop before managing its plugins.

```shell
dsh plugin --profile web remove dsh-plugin-trace-insight
dsh plugin --profile desktop remove dsh-plugin-trace-insight
```

Restart the relevant app. Analysis history and settings remain under `<DSH_HOME>/trace-insight`. The default home is `~/.dsh`.

## Switching from an earlier edition

This edition shares its package name and data format with earlier editions and is not installed alongside them as a second plugin. The tab edition can be updated directly.

If the file-patched sidebar edition is installed, stop DSH and use that edition's uninstaller to restore the DSH files it manages before installing this edition. Analysis history and settings are retained. Normal installation, deactivation and removal of this edition do not modify DSH installation files.

## Privacy and access

Use the host owner's session in Desktop or a local Web connection through `localhost` or `127.0.0.1`. External models receive cropped trajectory evidence with credential redaction. Raw and full-bundle exports require confirmation; review session information before sharing exports.

## License

[MIT](LICENSE)
