FROM node:24-alpine

WORKDIR /app/widget

COPY widget/package.json widget/package-lock.json ./
RUN npm ci

COPY widget/ ./

EXPOSE 3001

CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0"]

