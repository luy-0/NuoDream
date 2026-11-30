# NuoDream VPS 部署

生产站点运行在 `hetzner-bull` 的 `/opt/nuo-dream`。Docker Compose 运行一个非 root Next.js 容器，宿主机只发布 `127.0.0.1:3001`。`nuo-dream.withsea.site` 由宿主机 Nginx 转发，复用 EdgeOne 的公网 HTTPS 与 Cloudflare Tunnel 的本地入口。新发布不依赖 Vercel。

## 构建与更新

从待发布源码构建 Linux 镜像，使用与源码和部署配置对应的固定镜像标签。构建阶段使用锁文件安装依赖并运行项目的内容校验和 Next.js 构建。运行阶段只复制 standalone、静态文件和 public 素材。

```sh
# 在 VPS 上，从待发布源码目录构建。
docker --config /opt/nuo-dream/docker-cli build --network=host -t nuo-dream:<release> .
cd /opt/nuo-dream
docker --config /opt/nuo-dream/docker-cli compose config --quiet
docker --config /opt/nuo-dream/docker-cli compose up -d --wait --no-build
```

`docker-cli` 是项目独立的空客户端配置目录，不继承登录账户的 Docker 代理配置。当前 VPS 限制默认 Docker 网桥出站，因此仅构建使用宿主网络。运行仍使用独立 Compose 桥接网络，不使用 host network。

更新前在服务器的 `.env` 设置 `NUO_DREAM_IMAGE=nuo-dream:<release>`，`NUO_DREAM_PORT=3001` 不变。仅为运行时注入 `openrouter_jev_key`。保持 `.env` 为 `0600`，不要复制到构建上下文、提交到 Git 或输出完整 Compose 配置。现有的 DeepSeek 旧接口不属于主流程，生产不配置其密钥。

验证环回首页、Next.js 图片优化、视频 Range、候选接口和两条 CDN 回源后再结束发布。已有上一版时，把 `NUO_DREAM_IMAGE` 改回上一版标签并重新运行 Compose 即可回退。应用更新不需要修改 Nginx、DNS 或共享证书。
