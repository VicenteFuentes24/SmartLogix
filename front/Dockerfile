FROM node:22-bookworm-slim AS build
WORKDIR /app

# Copiamos solo package.json para evitar usar un package-lock generado en Windows.
# Ese lock puede dejar fuera la dependencia opcional Linux de Rollup.
COPY package.json ./
RUN npm install --include=optional

COPY . .

ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
