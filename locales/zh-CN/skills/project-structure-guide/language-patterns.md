---
source: ../../../../skills/project-structure-guide/language-patterns.md
source_version: 1.0.0
translation_version: 1.0.0
last_synced: 2026-10-11
source_hash: 4164884da2d0
status: current
translation_status: current
---

# 语言特定项目模式

各语言项目结构快速参考。

## Node.js / TypeScript

### Express/NestJS API

```
project/
├── src/
│   ├── index.ts
│   ├── app.ts
│   ├── config/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── models/
│   ├── middleware/
│   └── utils/
├── tests/
│   ├── unit/
│   └── integration/
├── package.json
├── tsconfig.json
└── .gitignore
```

### Next.js

```
project/
├── app/                  # App Router（Next.js 13+）
│   ├── layout.tsx
│   ├── page.tsx
│   └── api/
├── components/
├── lib/
├── public/
├── package.json
└── next.config.js
```

## Python

### FastAPI / Flask

```
project/
├── src/
│   └── app/
│       ├── __init__.py
│       ├── main.py
│       ├── config.py
│       ├── routers/
│       ├── services/
│       ├── models/
│       └── schemas/
├── tests/
├── pyproject.toml
├── requirements.txt
└── .gitignore
```

### Django

```
project/
├── project_name/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── apps/
│   └── app_name/
├── templates/
├── static/
├── manage.py
└── requirements.txt
```

## Go

### 标准布局

```
project/
├── cmd/
│   └── appname/
│       └── main.go
├── internal/
│   ├── app/
│   ├── handler/
│   ├── service/
│   └── repository/
├── pkg/
├── api/
├── configs/
├── go.mod
├── go.sum
└── Makefile
```

## Rust

### Binary 应用程序

```
project/
├── src/
│   ├── main.rs
│   ├── lib.rs
│   ├── config.rs
│   └── modules/
├── tests/
├── benches/
├── Cargo.toml
└── Cargo.lock
```

### Workspace

```
project/
├── crates/
│   ├── core/
│   ├── api/
│   └── cli/
├── Cargo.toml
└── Cargo.lock
```

## Kotlin

### Spring Boot

```
project/
├── src/
│   ├── main/
│   │   ├── kotlin/
│   │   │   └── com/example/
│   │   └── resources/
│   └── test/
├── build.gradle.kts
└── settings.gradle.kts
```

### Android

```
project/
├── app/
│   ├── src/
│   │   ├── main/
│   │   ├── test/
│   │   └── androidTest/
│   └── build.gradle.kts
├── build.gradle.kts
└── settings.gradle.kts
```

## PHP

### Laravel

```
project/
├── app/
│   ├── Http/
│   ├── Models/
│   └── Services/
├── config/
├── database/
├── public/
├── resources/
├── routes/
├── tests/
├── composer.json
└── artisan
```

## Ruby

### Rails

```
project/
├── app/
│   ├── controllers/
│   ├── models/
│   ├── views/
│   └── services/
├── config/
├── db/
├── lib/
├── spec/
├── Gemfile
└── Rakefile
```

## Swift

### iOS App（SwiftUI）

```
project/
├── AppName/
│   ├── App/
│   ├── Features/
│   ├── Core/
│   └── Resources/
├── AppNameTests/
├── AppNameUITests/
└── AppName.xcodeproj
```

### SPM Package

```
project/
├── Sources/
│   └── PackageName/
├── Tests/
│   └── PackageNameTests/
├── Package.swift
└── README.md
```

## Gitignore 必要项目

### 通用

```gitignore
# 构建输出
dist/
build/
out/
bin/

# 环境
.env
.env.*

# IDE
.idea/
.vscode/
*.swp

# 操作系统
.DS_Store
Thumbs.db
```

### 语言特定

| 语言 | 模式 |
|------|------|
| Node.js | node_modules/、*.log |
| Python | __pycache__/、*.pyc、.venv/ |
| Go | vendor/（如不使用 modules） |
| Rust | target/、Cargo.lock（库项目） |
| Java/.NET | *.class、bin/、obj/ |
