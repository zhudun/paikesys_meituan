# 多阶段构建 Dockerfile

# 阶段1：后端构建
FROM node:18-alpine AS backend

WORKDIR /app

# 复制后端文件
COPY package*.json ./
COPY . .

# 安装后端依赖
RUN npm ci --only=production

# 暴露端口
EXPOSE 3000

# 启动后端服务
CMD ["npm", "start"]

# 阶段2：前端构建
FROM node:18-alpine AS frontend-build

WORKDIR /frontend

# 复制前端文件
COPY frontend/package*.json ./
COPY frontend/ ./

# 安装前端依赖并构建
RUN npm ci && npm run build

# 阶段3：生产环境
FROM nginx:alpine

# 复制前端构建文件
COPY --from=frontend-build /frontend/dist /usr/share/nginx/html

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/nginx.conf

# 暴露端口
EXPOSE 80

# 启动 nginx
CMD ["nginx", "-g", "daemon off;"]
