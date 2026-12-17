# 简化启动脚本设计

## 目标

让 Windows 用户不需要手动填写 JDK、Playwright 驱动和 JAR 的长路径，只需在项目目录运行 `.启动.ps1` 即可启动 Get Jobs。

## 方案

新增项目根目录脚本 `启动.ps1`。脚本根据自身位置计算项目目录，自动定位现有 JDK、Playwright 驱动和可运行 JAR，设置 `JAVA_HOME` 后启动 Spring Boot 程序。

脚本启动前检查三个依赖：Java、Playwright 驱动和 JAR。缺失时显示具体路径并暂停，避免窗口一闪而过。程序退出时保留非零退出码提示。

## 验证

使用 PowerShell 执行脚本，确认 Java 进程启动、9527/6866 端口可用，并访问 `http://localhost:6866`。
