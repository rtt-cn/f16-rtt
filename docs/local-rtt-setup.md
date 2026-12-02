# 本地RTT运行说明

## 路径与版本

- RTT服务器：`D:\rtt-local`
- RTT commit：`3357ce3c3bba7244ab4f625ed4e7f18f0f74b912`
- F-16模块：`D:\f16-rtt`
- 便携Node：`D:\tools\node-v18.20.8-win-x64`
- 本地数据库：`D:\rtt-local\db`
- 模块Junction：`D:\rtt-local\public\f16-rtt` → `D:\f16-rtt`

## 新终端启用Node 18

```powershell
$env:Path = "D:\tools\node-v18.20.8-win-x64;$env:Path"
node --version
npm.cmd --version
where.exe node
```

预期Node版本为`v18.20.8`，且便携Node路径必须是`where.exe node`的第一项。该PATH修改只影响当前PowerShell会话。

## 安装依赖

服务器没有`package-lock.json`，依赖使用以下命令安装：

```powershell
cd D:\rtt-local
npm.cmd install --no-package-lock
```

当前实际安装`better-sqlite3@7.6.2`。不要运行`npm audit fix`或`npm audit fix --force`，以免未经验证地改变旧服务器依赖版本。

## 初始化数据库

数据库使用服务器commit自带的完整schema：

```text
D:\rtt-local\tools\sql\schema.txt
```

使用Node 18和已安装的`better-sqlite3`创建`D:\rtt-local\db`并完整执行该schema。不要修改schema，也不要连接线上数据库。服务器启动后会把journal mode设置为WAL。

本地`.env`为：

```dotenv
NODE_ENV=development
HTTP_PORT=8080
DATABASE=D:/rtt-local/db
```

`.env`和数据库均由RTT仓库的`.gitignore`忽略。

## 注册F-16模块

注册SQL位于：

```text
D:\f16-rtt\title.sql
```

可使用`better-sqlite3`或SQLite命令行将其执行到`D:\rtt-local\db`。SQL可重复执行，并注册：

- `title_id`：`f16-rtt`
- 角色顺序：`Blue`、`Red`

验证查询：

```sql
select title_id, title_name, bgg, is_hidden from titles where title_id='f16-rtt';
select rowid, title_id, role from roles where title_id='f16-rtt';
pragma integrity_check;
pragma foreign_key_check;
```

## 启动与停止

前台启动：

```powershell
$env:Path = "D:\tools\node-v18.20.8-win-x64;$env:Path"
cd D:\rtt-local
node server.js
```

看到以下日志才表示启动成功：

```text
Loading rules for f16-rtt
listening HTTP on *:8080
```

前台运行时使用`Ctrl+C`正常停止。若自行后台启动，必须记录PID并且只停止该PID，不要结束其他Node进程。确认状态：

```powershell
Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
```

## 本地地址

- 首页：`http://localhost:8080/`
- 游戏介绍：`http://localhost:8080/info/f16-rtt`
- 创建游戏：`http://localhost:8080/create/f16-rtt`

未登录访问创建页会重定向到登录页，这是正常的认证行为。

规则和参考表：

- `http://localhost:8080/f16-rtt/info/rules.html`
- `http://localhost:8080/f16-rtt/info/reference.html`

## 旧版RTT接口兼容

当前服务器commit会无条件调用：

```js
rules.ready(scenario, options, players)
```

模块已提供纯函数兼容实现。只有剧本有效、选项是普通对象或可解析为普通对象的JSON字符串，并且玩家恰好各占`Blue`与`Red`一个席位时才返回`true`。该函数不会修改输入。

开发占位美术使用原创资源：

- `cover.1x.jpg`：150×200 JPEG
- `cover.2x.jpg`：300×400 JPEG
- `favicon.svg`：自包含F16几何图标

2026-09-21 HTTP冒烟结果：首页、介绍页、封面、favicon、规则、参考表以及模块主要JS/CSS资源均返回200；未登录创建页正常302至登录页。服务器验证后已停止。

## 当前已知问题

- 尚未进行本地账号创建、创建对局或双窗口测试。
- `ready()`当前只接受明确占用`Blue`与`Red`的双人配置；旧服务器的随机席位模式尚未进行账号级验证。
- 当前界面仍是开发界面，尚未完成正式地图美术和完整交互测试。
