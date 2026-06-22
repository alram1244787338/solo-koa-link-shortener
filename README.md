# URL Shortener

Koa 短链接服务，nanoid 生成短码，301 跳转，访问统计，JSON 文件存储。

## 技术栈

- **框架**：Koa 2
- **路由**：koa-router
- **请求体解析**：koa-bodyparser
- **短码生成**：nanoid
- **测试**：Jest + supertest
- **数据存储**：JSON 文件（`data/links.json`）

## 目录结构

```
.
├── __tests__/
│   ├── routes.test.js      # HTTP 路由测试（supertest）
│   ├── store.test.js       # 数据存储单元测试
│   └── validate.test.js    # 校验中间件单元测试
├── src/
│   ├── middleware/
│   │   ├── index.js        # 中间件导出占位
│   │   └── validate.js     # URL 格式校验中间件
│   ├── routes/
│   │   └── index.js        # 路由定义
│   ├── utils/
│   │   ├── index.js        # 工具函数导出占位
│   │   └── store.js        # JSON 文件读写封装
│   └── app.js              # Koa 应用入口
├── data/                   # 运行时数据目录（git 忽略）
├── .gitignore
└── package.json
```

## 安装与运行

```bash
# 安装依赖
npm install

# 启动服务（默认端口 3000）
npm start
```

服务启动后访问：

```bash
curl http://localhost:3000
# {"message":"ok"}
```

可通过环境变量 `PORT` 自定义端口：

```bash
PORT=8080 npm start
```

## API 文档

### 1. 缩短链接

**POST** `/api/shorten`

接收原始 URL，生成 6 位短码并返回短链接。

**请求体**

```json
{
  "url": "https://example.com/long/path"
}
```

**响应（201 Created）**

```json
{
  "shortCode": "abc123",
  "shortUrl": "http://localhost:3000/abc123"
}
```

**错误响应（400 Bad Request）**

- 缺少 `url` 字段：`{ "error": "Missing required field: url" }`
- 非法 URL 格式：`{ "error": "Invalid URL format" }`
- 非 http/https 协议：`{ "error": "URL must start with http:// or https://" }`

### 2. 短码跳转

**GET** `/:code`

根据短码 301 重定向到原始 URL，每次跳转访问次数 +1。

**响应（301 Moved Permanently）**

```
Location: https://example.com/long/path
```

**错误响应（404 Not Found）**

```json
{
  "error": "Short code not found"
}
```

### 3. 访问统计

**GET** `/api/stats/:code`

查询短码的统计信息。

**响应（200 OK）**

```json
{
  "shortCode": "abc123",
  "originalUrl": "https://example.com/long/path",
  "visits": 42,
  "createdAt": "2026-06-22T05:00:00.000Z"
}
```

**错误响应（404 Not Found）**

```json
{
  "error": "Short code not found"
}
```

## 测试

```bash
npm test
```

包含 17 个用例，覆盖：

- **数据存储**：短码长度、读写正确性、重复创建唯一性、递增计数、并发写入安全（Promise.all 10 次并发不丢计数）、短码不存在返回 null
- **校验中间件**：合法 http/https 通过、非法协议返回 400、缺少字段返回 400、非字符串返回 400
- **HTTP 路由**：健康检查、缩短接口 201、301 重定向、统计接口、短码不存在 404（跳转 + 统计）

测试通过 `jest.mock('fs')` 模拟文件系统，不会写入真实磁盘。

## 特性

- 短码碰撞检测：生成短码后自动查重，最多重试 3 次
- 并发写入安全：incrementVisits 通过 Promise 链串行化，避免竞态
- 输入校验：严格校验 URL 协议与格式
- 统一错误格式：所有错误均以 `{ error: "..." }` JSON 形式返回
