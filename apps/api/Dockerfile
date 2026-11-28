FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
RUN npm install
COPY apps/api ./apps/api
COPY apps/web ./apps/web
COPY tsconfig.json ./
EXPOSE 4000
CMD ["npm", "run", "dev", "-w", "@hangariq/api"]
