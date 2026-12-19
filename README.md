<h1 align="center" style="padding-top: 60px;padding-bottom: 40px;">
    <a href="https://electerm.org">
        <img src="https://github.com/electerm/electerm-resource/raw/master/static/images/electerm.png", alt="" />
    </a>
</h1>

[English](README.md) | [中文](README.cn.md)

# electerm-cloud

A data sync site for [electerm](https://github.com/electerm/electerm) users.

Store and sync your electerm data (settings, bookmarks, connection history, etc.) securely in the cloud, and access them across all your devices.

## Features

- **Data sync** — securely store and retrieve your electerm sync data in the cloud
- **End-to-end encryption** — optionally set a sync password in electerm; bookmarks and profiles are encrypted with AES-256-GCM in the client before upload, so the server only ever stores ciphertext
- **Account** — sign in to manage your synced data

## Sync document size

`PUT /api/sync` accepts up to **2 MiB** of UTF-8 JSON if the document fits in one **400 KiB** DynamoDB item after gzip, encryption, base64 encoding and metadata. Repetitive bookmark lists compress well. Password-encrypted files usually reach the storage limit sooner. A size refusal (HTTP 413) leaves the previous document intact.

The API publishes both limits in `X-Sync-Max-KB` and `X-Sync-Item-Max-KB`. On PUT, `X-Sync-Item-KB` estimates the stored size. `X-Sync-Warn` reports `payload-near-limit` or `item-near-limit` above 80% of the respective limit. All KB headers use 1024-byte units.

Clients that enforce the old 280 KiB limit locally need an update before they can send larger documents.

## About electerm

electerm is an open-source terminal that supports SSH, SFTP, Telnet, serial connections, RDP, VNC, Spice, and FTP (Linux, Mac, Windows, Android, HarmonyOS, iOS).

<p>
  <a href="https://electerm.org/#windows"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/windows.svg" width="104" alt="Download for Windows"></a>
  <a href="https://electerm.org/#mac"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/mac.svg" width="104" alt="Download for macOS"></a>
  <a href="https://electerm.org/#linux"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/linux.svg" width="104" alt="Download for Linux"></a>
  <a href="https://electerm.org/#android"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/android.svg" width="104" alt="Download for Android"></a>
  <a href="https://electerm.org/#harmony"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/harmony.svg" width="104" alt="Download for HarmonyOS"></a>
  <a href="https://electerm.org/#ios"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/ios.svg" width="104" alt="Download for iOS"></a>
</p>

<p>
  <a href="https://electerm.org/#windows-win7">Windows&nbsp;7</a>&nbsp;·&nbsp;<a href="https://electerm.org/#mac">macOS&nbsp;10.15+</a>
  &emsp;
  <a href="https://electerm.org/#linux-x86_64_legacy">Ubuntu&nbsp;18.04</a>&nbsp;·&nbsp;<a href="https://electerm.org/#linux-x86_64_legacy">UOS</a>&nbsp;·&nbsp;<a href="https://electerm.org/#linux-x86_64_legacy">Kylin</a>
  &emsp;
  <a href="https://electerm.org/#linux-loong64">LoongArch</a>&nbsp;·&nbsp;<a href="https://electerm.org/#linux-riscv64">RISC&#8209;V</a>&nbsp;·&nbsp;<a href="https://electerm.org/#linux-ppc64le">PowerPC</a>
</p>

<p>
  <a href="https://electerm.org">Home</a> ·
  <a href="https://docs.electerm.org">Docs</a> ·
  <a href="https://theme.electerm.org">Theme</a> ·
  <a href="https://github.com/electerm/electerm-web-docker">Docker</a> ·
  <a href="https://demo.electerm.org">Demo</a> ·
  <a href="https://www.microsoft.com/store/apps/9NCN7272GTFF">Microsoft&nbsp;Store</a> ·
  <a href="https://apps.apple.com/us/app/electerm/id6792971552">App&nbsp;Store</a> ·
  <a href="https://play.google.com/store/apps/details?id=org.electerm.electerm">Google&nbsp;Play</a> ·
  <a href="https://appgallery.huawei.com/app/detail?id=org.electerm.electerm">AppGallery</a> ·
  <a href="https://snapcraft.io/electerm">Snap&nbsp;Store</a>
  <br>
  <a href="https://repos.electerm.org/deb">deb&nbsp;repo</a> ·
  <a href="https://repos.electerm.org/rpm">rpm&nbsp;repo</a> ·
  <a href="https://github.com/electerm/electerm-android">Android</a> ·
  <a href="https://github.com/electerm/electerm-harmony">HarmonyOS</a>
</p>

<div>🌐 <strong><a href="https://cloud.electerm.org">electerm online</a></strong> — Public free online electerm app</div>
<div>🤖 <strong><a href="https://ai.electerm.org">electerm AI</a></strong> — Free AI for electerm users</div>
<div>💻 <strong><a href="https://github.com/electerm/electerm-web">electerm-web</a></strong> — Web app version running in browser (including mobile device)</div>

## Local development & testing

Requires Node.js and Java (for DynamoDB Local).

```bash
cp sample.env .env        # fill in JWT_SECRET, ADMIN_GITHUB_LOGIN, TEST_TOKEN
npm i

npm run db                # downloads DynamoDB Local into bin/ and starts it on port 8000
npm run ct                # creates the 5 tables (User/AdminUser/Token/Data/Statics)
npm run seed              # creates admin user + statics + a test user/token matching TEST_TOKEN

npm run c                 # dev server on http://127.0.0.1:5678
npm test                  # jest: unit tests + e2e sync test against the local stack
```

Useful scripts: `npm run init` (create admin user), `npm run st` (init statics), `npm run adu` (add test users), `npm run cl` (clean orphaned records, needs `ALLOW_DESTRUCTIVE=true`), `npm run cdb` (wipe all tables, needs `ALLOW_DESTRUCTIVE=true`), `npm run db-stop` (stop DynamoDB Local).

## License

[MIT](LICENSE)
