<h1 align="center" style="padding-top: 60px;padding-bottom: 40px;">
    <a href="https://electerm.org">
        <img src="https://github.com/electerm/electerm-resource/raw/master/static/images/electerm.png", alt="" />
    </a>
</h1>

[English](README.md) | [中文](README.cn.md)

# electerm-cloud

[electerm](https://github.com/electerm/electerm) 用户的数据同步站点。

将你的 electerm 数据（设置、书签、连接历史等）安全地存储在云端并同步，可在所有设备间访问。

## 功能特性

- **数据同步** —— 将你的 electerm 同步数据安全存储在云端并读取
- **端到端加密** —— 可在 electerm 中设置同步密码，书签和登录配置会在客户端以 AES-256-GCM 加密后再上传，服务端只存储密文
- **账号** —— 登录以管理你的同步数据

## 同步文档大小

`PUT /api/sync` 接受最大 **2 MiB** 的 UTF-8 JSON 文档。文档经 gzip 压缩、加密和 base64 编码后，连同元数据必须能存入一条 **400 KiB** 以内的 DynamoDB 记录。结构重复的书签列表压缩率较高，使用同步密码加密的文件通常更早达到存储上限。文档过大时，服务器返回 HTTP 413，保留上次同步的数据。

接口通过 `X-Sync-Max-KB` 和 `X-Sync-Item-Max-KB` 分别公布上传和存储上限。PUT 响应中的 `X-Sync-Item-KB` 表示预计存储大小。超过相应上限的 80% 时，`X-Sync-Warn` 会返回 `payload-near-limit` 或 `item-near-limit`。这些响应头中的 1 KB 等于 1024 字节。

仍在本地限制上传大小为 280 KiB 的客户端需要更新后才能发送更大的文档。

## 关于 electerm

electerm 是一款开源终端，支持 SSH、SFTP、Telnet、串口、RDP、VNC、Spice 和 FTP (Linux, Mac, Windows, Android, HarmonyOS, iOS)。

<p>
  <a href="https://electerm.org/zh-cn/#windows"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/windows.svg" width="104" alt="下载 Windows 版"></a>
  <a href="https://electerm.org/zh-cn/#mac"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/mac.svg" width="104" alt="下载 macOS 版"></a>
  <a href="https://electerm.org/zh-cn/#linux"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/linux.svg" width="104" alt="下载 Linux 版"></a>
  <a href="https://electerm.org/zh-cn/#android"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/android.svg" width="104" alt="下载 Android 版"></a>
  <a href="https://electerm.org/zh-cn/#harmony"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/harmony.svg" width="104" alt="下载 HarmonyOS 版"></a>
  <a href="https://electerm.org/zh-cn/#ios"><img src="https://raw.githubusercontent.com/electerm/electerm-resource/master/static/icons/ios.svg" width="104" alt="下载 iOS 版"></a>
</p>

<p>
  <a href="https://electerm.org/zh-cn/#windows-win7">Windows&nbsp;7</a>&nbsp;·&nbsp;<a href="https://electerm.org/zh-cn/#mac">macOS&nbsp;10.15+</a>
  &emsp;
  <a href="https://electerm.org/zh-cn/#linux-x86_64_legacy">Ubuntu&nbsp;18.04</a>&nbsp;·&nbsp;<a href="https://electerm.org/zh-cn/#linux-x86_64_legacy">UOS</a>&nbsp;·&nbsp;<a href="https://electerm.org/zh-cn/#linux-x86_64_legacy">麒&#8288;麟</a>
  &emsp;
  <a href="https://electerm.org/zh-cn/#linux-loong64">龙&#8288;芯</a>&nbsp;·&nbsp;<a href="https://electerm.org/zh-cn/#linux-riscv64">RISC&#8209;V</a>&nbsp;·&nbsp;<a href="https://electerm.org/zh-cn/#linux-ppc64le">PowerPC</a>
</p>

<p>
  <a href="https://electerm.org">主页</a> ·
  <a href="https://docs.electerm.org">文档</a> ·
  <a href="https://theme.electerm.org">主题</a> ·
  <a href="https://github.com/electerm/electerm-web-docker">Docker</a> ·
  <a href="https://demo.electerm.org">在线演示</a> ·
  <a href="https://www.microsoft.com/store/apps/9NCN7272GTFF">微软商店</a> ·
  <a href="https://apps.apple.com/us/app/electerm/id6792971552">App&nbsp;Store</a> ·
  <a href="https://play.google.com/store/apps/details?id=org.electerm.electerm">Google&nbsp;Play</a> ·
  <a href="https://appgallery.huawei.com/app/detail?id=org.electerm.electerm">华&#8288;为&#8288;应&#8288;用&#8288;市&#8288;场</a> ·
  <a href="https://snapcraft.io/electerm">Snap&nbsp;商店</a>
  <br>
  <a href="https://repos.electerm.org/deb">deb&nbsp;仓库</a> ·
  <a href="https://repos.electerm.org/rpm">rpm&nbsp;仓库</a> ·
  <a href="https://github.com/electerm/electerm-android">Android</a> ·
  <a href="https://github.com/electerm/electerm-harmony">鸿蒙</a>
</p>

<div>🌐 <strong><a href="https://cloud.electerm.org">electerm 在线版</a></strong> — 公共免费在线 electerm 应用</div>
<div>🤖 <strong><a href="https://ai.electerm.org">electerm AI</a></strong> — 免费为 electerm 用户提供 AI</div>
<div>💻 <strong><a href="https://github.com/electerm/electerm-web">electerm-web</a></strong> — 运行于浏览器(支持移动设备)的 web app 版本</div>

## 本地开发与测试

需要 Node.js 和 Java（DynamoDB Local 依赖 Java）。

```bash
cp sample.env .env        # 填写 JWT_SECRET、ADMIN_GITHUB_LOGIN、TEST_TOKEN
npm i

npm run db                # 下载 DynamoDB Local 到 bin/ 并启动（端口 8000）
npm run ct                # 创建 5 张表（User/AdminUser/Token/Data/Statics）
npm run seed              # 创建管理员用户、统计计数，以及与 TEST_TOKEN 匹配的测试用户与 token

npm run c                 # 开发服务器 http://127.0.0.1:5678
npm test                  # jest：单元测试 + 基于本地环境的 e2e 同步测试
```

常用脚本：`npm run init`（创建管理员用户）、`npm run st`（初始化统计）、`npm run adu`（添加测试用户）、`npm run cl`（清理孤立数据，需 `ALLOW_DESTRUCTIVE=true`）、`npm run cdb`（清空所有表，需 `ALLOW_DESTRUCTIVE=true`）、`npm run db-stop`（停止 DynamoDB Local）。

## 许可证

[MIT](LICENSE)
