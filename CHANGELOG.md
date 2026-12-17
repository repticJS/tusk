# Changelog

## 0.19.2

- Copy and paste files to and from a remote desktop: copy files in Explorer on one computer and paste them on the other, in either direction. It uses the connection's **Share the clipboard** option, which until now carried text only (Tusk on Windows).

## 0.19.1

- Importing from FileZilla now brings in SFTP sites too. They're added as SSH hosts (SFTP runs over SSH), with their password or key file: right-click one → **Open file manager** to browse its files.
- When an FTP server refuses encrypted connections (for example "534 Local policy on server does not allow TLS secure connections"), the Files tab says so and offers **Switch this site to plain FTP**.

## 0.19.0

- Import FTP sites from FileZilla: **+** → **Import from FileZilla…** (or right-click a folder) reads `%APPDATA%\FileZilla\sitemanager.xml` or a file made with *File → Export*, and adds its FTP sites with their folders, start folders and saved passwords.
- SFTP and implicit-FTPS sites in the file are skipped and listed, and passwords locked by a FileZilla master password are asked for when you connect.

## 0.18.3

- Fixed a crash when closing the last remote desktop tab that goes through a FortiGate VPN.
- A cleanly closed SSH connection is no longer logged as an error.

## 0.18.2

- Remote desktops reconnect on their own when the connection drops, as long as the VPN tunnel is still up (up to 3 times in 5 minutes).
- Clearer message when a connection drops: "the remote PC or the network closed the connection" instead of the TLS `close_notify` error, and "The VPN connection dropped" when the tunnel itself is gone.
- The log records how each connection through the VPN ended: closed by Tusk, closed by the remote PC, or reset or timed out.

## 0.18.1

- Crash and connection logs: Tusk now keeps `tusk.log` and `crash.log` in its settings folder (`%APPDATA%\dev.tusk.app`). Open it with **Open log folder** in the command palette (Ctrl+P).
- A crash records its message, where in Tusk it happened and a backtrace, so it can be found and fixed.
- SSH connections, the FortiGate VPN and remote desktops log when they connect, fail, or drop, and why.

## 0.18.0

- Remote desktops behind a FortiGate VPN: set **Connect through** to *FortiGate VPN with single sign-on* and enter the gateway from FortiClient. Tusk signs in through your company's page in your browser and sends only that desktop through the VPN. The rest of your PC stays off the VPN, with no FortiClient, network adapter or admin rights needed.
- The tunnel is shared by that desktop's tabs and closes with the last one. The gateway's certificate is checked like a remote desktop's, and you're asked before trusting one your PC doesn't.

## 0.17.0

- Pop out a remote desktop: **Pop out** in its toolbar moves it to a window of its own without reconnecting, so you can put it on another monitor and make it full screen there. Closing the window (or **Back to tab**) brings it back to its tab.
- Claude can use remote desktops: give one read-only access to let Claude see the screen, or read & write to let it click, type, press keys, scroll and drag. Claude gets a screenshot after each step.
- If the desktop isn't open, Tusk opens its tab and connects, so you can watch Claude work. A note on the desktop says when Claude is using it; **Take over** stops its mouse and keyboard until you hand it back.
- One OK covers all of Claude's clicks and typing on a desktop when you choose "Allow for this session". Claude's screenshots show in the side panel.

## 0.16.0

- Watch Claude in a terminal: when Claude works on a server or database, a "Claude · name" tab shows each command or query being typed at a prompt, with the output scrolling in as it runs.
- Stop Claude: press Ctrl+C in that terminal, or Stop in the side panel. Server commands are hung up, queries are cancelled, and Claude is told you stopped it.
- "Watch in terminal" on any step in the side panel, and a setting to turn the automatic terminal tab off.

## 0.15.0

- Watch Claude work: a side panel shows each thing Claude does in Tusk as it happens, opening on its own when Claude starts (or click Claude in the status bar).
- See the full SQL, command or file Claude asked for, a command's output as it runs, exactly what Claude got back, and how long it took.
- Steps waiting for your OK are marked, and the status bar says when Claude is working.
- Jump from a step to the same place in Tusk: open Claude's query in the editor, a terminal on that server, or its files.

## 0.14.0

- Claude can use Tusk (MCP): let the Claude desktop app or Claude Code query your databases, check servers, read logs and files, and, if you allow it, change data, run commands, write files and run saved commands.
- Off by default: turn it on in the new Claude tab, then give each connection, server, FTP site or folder read-only or read & write access.
- Read-only queries can't change anything (one statement, in a read-only transaction). Changes ask for your OK in Tusk unless you say otherwise.
- One click adds Tusk to the Claude app; Claude Code gets a ready-made command. Everything Claude does is listed in the Claude tab.

## 0.13.0

- Remote desktop: connect to Windows PCs and servers (RDP) in a Tusk tab. Save the user, domain and password, put connections in folders and share them.
- Display options per connection: fit the tab (resizes with it) or a fixed size, colour depth, best looking or fastest, and full screen.
- Sound from the remote computer, shared clipboard on Windows, and Send keys for Ctrl+Alt+Del, the Windows key and Alt+Tab.
- The computer's certificate is checked on first connect and you're warned if it changes, before any password is sent.

## 0.12.0

- File manager: a FileZilla-style Files tab with this PC on one side and a server on the other. Drag files and folders between them, or double-click to transfer.
- Works over SFTP through your SSH hosts, and with FTP and FTPS sites, which you save in the sidebar (+ → New FTP site), put in folders and share like SSH hosts.
- Transfer queue with progress, speed, time left, cancel and retry. Choose what happens when a file already exists: ask, overwrite, overwrite if newer, or skip.
- Edit server files in a tab, rename, create folders, delete, sort, filter and show hidden files on either side.

## 0.11.0

- Services: Discover lists each server's systemd services, failed first. Start, stop, restart, reload, enable or disable them, and follow their logs (journal) in a terminal.
- When an action needs your sudo password, Tusk opens a terminal for it.
- SSH terminals show failed services in their header.

## 0.10.0

- Saved commands: save deploys, restarts and other scripts and run them on one or many servers at once, with live output from each, exit codes, cancel, and "run again where it failed".
- Run them from the Commands tab, a host's right-click menu, the ⚡ menu in a terminal header, or the command palette.
- Shared folders now include the commands for their servers.

## 0.9.0

- Monitoring: pick SSH hosts to watch (right-click → Monitor this host). Tusk checks them every few minutes and sends a Windows notification for full disks, low memory, failed services, crashed PM2 apps and containers, certificates about to expire, and servers that stop answering, and again when each is fixed.
- A bell in the status bar shows the number of problems; the Monitoring tab shows every server's state and the alert history.

## 0.8.0

- Activity dashboard: right-click a connection or database → Activity & sessions. Live connections, transactions per second, cache hit rate, and every session with its query and how long it's been running.
- See which sessions are waiting on locks and which session is blocking them; cancel a query or terminate a session from the dashboard.
- Replica status and table health (dead rows, full table scans, last vacuum and analyze).

## 0.7.0

- Share folders: right-click a folder → Share folder… to send its connections, SSH hosts and tunnels as a share code or .tusk file. Import with + → Import shared folder….
- Optionally include passwords, SSH passwords and private key files, encrypted with a passphrase.
- Shares bring along SSH hosts their connections tunnel through, and imports never overwrite what you already have.

## 0.6.0

- PM2 support: Discover now lists PM2 apps on your servers (and this PC) with live status, CPU, memory, uptime and restarts. Start, stop, restart, reload, delete, clear logs, reset counters, save the process list, bring back saved apps, and start new apps. Logs and Monitor open in a terminal tab.
- Works with PM2 installed through nvm, Volta and similar, and never starts a PM2 daemon just by looking.
- SSH terminals count PM2 apps in their header.
- Server scans, stats and the file panel now work for users whose login shell is fish or tcsh.

## 0.5.0

- Discover: scan this PC and your SSH servers for databases (PostgreSQL, MySQL, MariaDB, Redis, MongoDB, SQL Server and more) and Docker or Podman containers. Open it from the radar button at the top of the sidebar.
- SSH servers are scanned in the background when you open a terminal; the terminal header shows what was found.
- Add a found PostgreSQL server or container as a connection in one click, with the details filled in (through the SSH host when needed). Forward other databases to this PC.
- Start, stop and restart containers, follow their logs, or open a shell inside them.

## 0.4.1

- Server stats for SSH terminals: a live strip under the terminal shows CPU, memory, disk, network, load, uptime and logged-in users. Click it for graphs, all disks and the top processes. Works with Linux servers, and uses the terminal's own connection (no extra login).

## 0.4.0

- Local terminals: PowerShell, Command Prompt, Git Bash and WSL distros in tabs, found automatically. Open one from the new monitor button at the top of the sidebar.
- Multi-exec: type into several terminals at once, SSH and local, and optionally see them side by side.

## 0.3.0

- SSH tunnels: local (-L), remote (-R) and dynamic SOCKS (-D) port forwarding through your saved SSH hosts. Manage them in the new Tunnels tab, with live connection and traffic counters. Tunnels reconnect by themselves if the connection drops, and can start automatically when Tusk opens.
- PostgreSQL over SSH: choose "Connect through" an SSH host in a connection's settings to reach databases that are only reachable from a server.

## 0.2.3

- Folders in the sidebar: group SSH hosts and PostgreSQL connections together, nest folders inside folders, and collapse them. Use the + button or right-click a folder to create one, then drag items onto it or right-click and choose "Move to…".
- Deleting a folder keeps its contents: they move up one level.

## 0.2.2

- SSH hosts can have a start folder (e.g. /home/New Webapp): the terminal and file panel open there when you connect. Set it in the host's settings, or right-click a folder in the file panel and choose "Use as start folder".

## 0.2.1

- After an update, Tusk now confirms it on the next launch ("Updated to Tusk 0.2.1").

## 0.2.0

- Automatic updates: Tusk checks for new versions and installs them with one click.
- SSH terminals: saved hosts, password, key file and SSH agent login, host key checks.
- SFTP file panel next to each terminal: follows your current folder, drag-and-drop upload, download, edit remote files.
- Works with PostgreSQL 9.6 and newer.
- Fixed fast typing in terminals sometimes arriving out of order.

## 0.1.0

- First version: PostgreSQL browser, data grid with editing, SQL editor, export.
