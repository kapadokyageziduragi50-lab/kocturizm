# Nigkoç Turizm — üretim kapsayıcısı. Veri (.data: veritabanı, yüklenen fotoğraflar, yedekler) kalıcı bir diske bağlanmalıdır: /app/.data
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
VOLUME ["/app/.data"]
CMD ["npm", "run", "start", "--", "-p", "3000"]
